import { randomUUID } from "node:crypto";

import { AdyenError, type AdyenConfig, type Result, ok, err } from "./types.js";

// ─── Telemetry ──────────────────────────────────────────────────────────────

export interface TelemetryEvent {
  readonly type: "request.start" | "request.stop";
  readonly method: string;
  readonly url: string;
  readonly durationMs?: number;
  readonly httpStatus?: number;
  readonly ok?: boolean;
}

export type TelemetryHandler = (event: TelemetryEvent) => void;

const telemetryHandlers = new Set<TelemetryHandler>();

export function addTelemetryHandler(handler: TelemetryHandler): () => void {
  telemetryHandlers.add(handler);
  return (): void => {
    telemetryHandlers.delete(handler);
  };
}

function emit(event: TelemetryEvent): void {
  for (const h of telemetryHandlers) {
    try {
      h(event);
    } catch {
      // Telemetry handlers must not crash the caller
    }
  }
}

// ─── PCI-safe body redaction ────────────────────────────────────────────────

const SENSITIVE_KEYS = new Set([
  "cardNumber",
  "cvv",
  "cvc",
  "expiryMonth",
  "expiryYear",
  "number",
  "holderName",
  "encryptedCardNumber",
  "encryptedSecurityCode",
  "encryptedExpiryMonth",
  "encryptedExpiryYear",
]);

function redact(body: unknown): unknown {
  if (typeof body !== "object" || body === null) {
    return body;
  }
  if (Array.isArray(body)) {
    return body.map(redact);
  }
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(body as Record<string, unknown>)) {
    out[k] = SENSITIVE_KEYS.has(k) ? "[REDACTED]" : redact(v);
  }
  return out;
}

// ─── Circuit breaker ────────────────────────────────────────────────────────

type CircuitState = "closed" | "open" | "half-open";

interface CircuitBreakerOptions {
  readonly failureThreshold: number;
  readonly resetTimeoutMs: number;
}

class CircuitBreaker {
  private state: CircuitState = "closed";
  private failures = 0;
  private lastFailureAt: number | null = null;
  private readonly opts: CircuitBreakerOptions;

  constructor(opts: Partial<CircuitBreakerOptions> = {}) {
    this.opts = {
      failureThreshold: opts.failureThreshold ?? 5,
      resetTimeoutMs: opts.resetTimeoutMs ?? 30_000,
    };
  }

  get currentState(): CircuitState {
    this.maybeHalfOpen();
    return this.state;
  }

  allow(): boolean {
    this.maybeHalfOpen();
    return this.state !== "open";
  }

  recordSuccess(): void {
    this.state = "closed";
    this.failures = 0;
    this.lastFailureAt = null;
  }

  recordFailure(): void {
    this.failures++;
    this.lastFailureAt = Date.now();
    if (this.failures >= this.opts.failureThreshold) {
      this.state = "open";
    }
  }

  private maybeHalfOpen(): void {
    if (
      this.state === "open" &&
      this.lastFailureAt !== null &&
      Date.now() - this.lastFailureAt >= this.opts.resetTimeoutMs
    ) {
      this.state = "half-open";
    }
  }
}

// ─── Token bucket rate limiter ──────────────────────────────────────────────

class RateLimiter {
  private tokens: number;
  private lastRefill: number = Date.now();
  private readonly rate: number; // tokens per second
  private readonly burst: number;

  constructor(rate = 100, burst = 200) {
    this.rate = rate;
    this.burst = burst;
    this.tokens = burst;
  }

  async acquire(n = 1): Promise<void> {
    let acquired = false;
    while (!acquired) {
      this.refill();
      if (this.tokens >= n) {
        this.tokens -= n;
        acquired = true;
      } else {
        // Wait for one token to become available
        await sleep(Math.ceil((1 / this.rate) * 1000));
      }
    }
  }

  private refill(): void {
    const now = Date.now();
    const elapsed = (now - this.lastRefill) / 1000;
    this.tokens = Math.min(this.burst, this.tokens + this.rate * elapsed);
    this.lastRefill = now;
  }
}

// ─── Shared instances ────────────────────────────────────────────────────────

const circuitBreaker = new CircuitBreaker();
const rateLimiter = new RateLimiter();

/** Reset circuit breaker to closed state — used in tests between calls. */
export function resetCircuitBreaker(): void {
  circuitBreaker.recordSuccess();
}

// ─── HTTP client ────────────────────────────────────────────────────────────

export type HttpMethod = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";

export interface RequestOptions {
  readonly method?: HttpMethod;
  readonly body?: unknown;
  readonly query?: Record<string, string | number | boolean>;
  readonly idempotencyKey?: string;
  /** Override config for this call only. */
  readonly config?: AdyenConfig;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function buildHeaders(config: AdyenConfig, idempotencyKey?: string): Record<string, string> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
    "X-API-Key": config.apiKey,
    "User-Agent": `adyen-client/0.1.0 node/${process.version}`,
  };
  if (idempotencyKey) {
    headers["Idempotency-Key"] = idempotencyKey;
  }
  return headers;
}

function buildQuery(params?: Record<string, string | number | boolean>): string {
  if (!params || Object.keys(params).length === 0) {
    return "";
  }
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    qs.set(k, String(v));
  }
  return `?${qs.toString()}`;
}

async function doRequest(
  url: string,
  method: HttpMethod,
  headers: Record<string, string>,
  body: unknown,
  timeoutMs: number,
): Promise<Result<unknown>> {
  const controller = new AbortController();
  const timer = setTimeout(() => {
    controller.abort();
  }, timeoutMs);

  try {
    const response = await fetch(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : null,
      signal: controller.signal,
    });

    clearTimeout(timer);

    // 204 No Content and similar empty-body responses
    let responseBody: unknown = null;
    const contentType = response.headers.get("content-type") ?? "";
    if (response.status !== 204 && contentType.includes("json")) {
      const text = await response.text();
      responseBody = text.length > 0 ? (JSON.parse(text) as unknown) : null;
    } else if (response.status !== 204) {
      try {
        responseBody = await response.json();
      } catch {
        responseBody = null;
      }
    }

    if (response.ok) {
      return ok(responseBody);
    }

    const bodyMap =
      typeof responseBody === "object" && responseBody !== null
        ? (responseBody as Record<string, unknown>)
        : { message: `HTTP ${response.status}` };

    return err(AdyenError.fromResponse(bodyMap, response.status));
  } catch (e: unknown) {
    clearTimeout(timer);

    if (e instanceof Error && e.name === "AbortError") {
      return err(AdyenError.timeout());
    }
    return err(AdyenError.network(e instanceof Error ? e.message : "Unknown network error"));
  }
}

/**
 * Core request function used by all API modules.
 * Applies rate limiting, circuit breaking, retry, telemetry, and idempotency.
 */
export async function request<T = unknown>(
  url: string,
  opts: RequestOptions & { config: AdyenConfig },
): Promise<Result<T>> {
  const { config, method = "GET", body, query, idempotencyKey } = opts;

  const fullUrl = url + buildQuery(query);
  const idemKey = idempotencyKey ?? (method === "POST" ? randomUUID() : undefined);
  const headers = buildHeaders(config, idemKey);

  if (!circuitBreaker.allow()) {
    return err(
      new AdyenError({
        type: "network_error",
        message: "Circuit breaker is open",
        retryable: false,
      }),
    );
  }

  const startMs = Date.now();
  emit({ type: "request.start", method, url: fullUrl });

  let lastResult: Result<T> = err(
    new AdyenError({ type: "network_error", message: "No attempts made", retryable: false }),
  );

  for (let attempt = 0; attempt <= config.maxRetries; attempt++) {
    if (attempt > 0) {
      await sleep(config.retryDelay * Math.pow(2, attempt - 1));
    }

    await rateLimiter.acquire();

    const raw = await doRequest(fullUrl, method, headers, body, config.timeout);

    if (raw.ok) {
      circuitBreaker.recordSuccess();
      lastResult = ok(raw.data as T);
      break;
    } else {
      if (raw.error.retryable && attempt < config.maxRetries) {
        circuitBreaker.recordFailure();
        lastResult = raw;
        continue;
      }
      circuitBreaker.recordFailure();
      lastResult = raw;
      break;
    }
  }

  const durationMs = Date.now() - startMs;
  const result = lastResult;

  emit({
    type: "request.stop",
    method,
    url: fullUrl,
    durationMs,
    ...(result.ok
      ? { httpStatus: 200 }
      : result.error.status !== null
        ? { httpStatus: result.error.status }
        : {}),
    ok: result.ok,
  });

  return result;
}

/** GET shorthand. */
export function get<T = unknown>(
  url: string,
  opts: Omit<RequestOptions, "method"> & { config: AdyenConfig },
): Promise<Result<T>> {
  return request<T>(url, { ...opts, method: "GET" });
}

/** POST shorthand. */
export function post<T = unknown>(
  url: string,
  body: unknown,
  opts: Omit<RequestOptions, "method" | "body"> & { config: AdyenConfig },
): Promise<Result<T>> {
  return request<T>(url, { ...opts, method: "POST", body });
}

/** PATCH shorthand. */
export function patch<T = unknown>(
  url: string,
  body: unknown,
  opts: Omit<RequestOptions, "method" | "body"> & { config: AdyenConfig },
): Promise<Result<T>> {
  return request<T>(url, { ...opts, method: "PATCH", body });
}

/** DELETE shorthand. */
export function del<T = unknown>(
  url: string,
  opts: Omit<RequestOptions, "method"> & { config: AdyenConfig },
): Promise<Result<T>> {
  return request<T>(url, { ...opts, method: "DELETE" });
}

export { redact };
