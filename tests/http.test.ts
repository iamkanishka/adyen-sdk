import { afterEach, describe, expect, it } from "vitest";

import { get, post, patch, del, addTelemetryHandler, resetCircuitBreaker } from "../src/http.js";
import { buildConfig } from "../src/types.js";
import { http, HttpResponse } from "./mocks/handlers.js";
import { server } from "./mocks/server.js";

// No retries for error-classification tests — ensures single-call behaviour
const config = buildConfig({ apiKey: "test_key", maxRetries: 0, retryDelay: 10 });
// Retry-enabled config only for retry-logic tests
const retryConfig = buildConfig({ apiKey: "test_key", maxRetries: 2, retryDelay: 10 });

const BASE = "https://checkout-test.adyen.com";

afterEach(() => {
  resetCircuitBreaker();
});

// ─── GET ─────────────────────────────────────────────────────────────────────

describe("get()", () => {
  it("returns ok with parsed JSON body on 200", async () => {
    server.use(
      http.get(`${BASE}/v72/sessions/SID_1`, () =>
        HttpResponse.json({ id: "SID_1", sessionData: "abc" }),
      ),
    );
    const result = await get(`${BASE}/v72/sessions/SID_1`, { config });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect((result.data as Record<string, unknown>).id).toBe("SID_1");
    }
  });

  it("sends X-API-Key header", async () => {
    server.use(
      http.get(`${BASE}/v72/sessions/AUTH_CHECK`, ({ request }) => {
        expect(request.headers.get("x-api-key")).toBe("test_key");
        return HttpResponse.json({});
      }),
    );
    const result = await get(`${BASE}/v72/sessions/AUTH_CHECK`, { config });
    expect(result.ok).toBe(true);
  });

  it("sends User-Agent header matching adyen-client", async () => {
    server.use(
      http.get(`${BASE}/v72/ua`, ({ request }) => {
        expect(request.headers.get("user-agent")).toMatch(/adyen-client/);
        return HttpResponse.json({});
      }),
    );
    await get(`${BASE}/v72/ua`, { config });
  });

  it("appends query parameters to URL", async () => {
    server.use(
      http.get(`${BASE}/v72/search`, ({ request }) => {
        const url = new URL(request.url);
        expect(url.searchParams.get("pageSize")).toBe("10");
        expect(url.searchParams.get("status")).toBe("active");
        return HttpResponse.json({ items: [] });
      }),
    );
    const result = await get(`${BASE}/v72/search`, {
      config,
      query: { pageSize: 10, status: "active" },
    });
    expect(result.ok).toBe(true);
  });

  it("returns not_found error on 404", async () => {
    server.use(
      http.get(`${BASE}/v72/missing`, () =>
        HttpResponse.json({ message: "Not found" }, { status: 404 }),
      ),
    );
    const result = await get(`${BASE}/v72/missing`, { config });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.type).toBe("not_found");
      expect(result.error.status).toBe(404);
    }
  });

  it("returns auth_error on 401", async () => {
    server.use(
      http.get(`${BASE}/v72/protected`, () =>
        HttpResponse.json({ message: "Unauthorized", errorCode: "000" }, { status: 401 }),
      ),
    );
    const result = await get(`${BASE}/v72/protected`, { config });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.type).toBe("auth_error");
      expect(result.error.retryable).toBe(false);
    }
  });

  it("returns auth_error on 403", async () => {
    server.use(
      http.get(`${BASE}/v72/forbidden`, () =>
        HttpResponse.json({ message: "Forbidden" }, { status: 403 }),
      ),
    );
    const result = await get(`${BASE}/v72/forbidden`, { config });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.type).toBe("auth_error");
    }
  });

  it("returns validation_error on 422 with errorCode", async () => {
    server.use(
      http.get(`${BASE}/v72/invalid`, () =>
        HttpResponse.json({ message: "Required field missing", errorCode: "130" }, { status: 422 }),
      ),
    );
    const result = await get(`${BASE}/v72/invalid`, { config });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.type).toBe("validation_error");
      expect(result.error.errorCode).toBe("130");
    }
  });

  it("returns rate_limited on 429 (retryable)", async () => {
    server.use(
      http.get(`${BASE}/v72/limited`, () =>
        HttpResponse.json({ message: "Rate limit exceeded" }, { status: 429 }),
      ),
    );
    const result = await get(`${BASE}/v72/limited`, { config });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.type).toBe("rate_limited");
      expect(result.error.retryable).toBe(true);
    }
  });

  it("returns server_error on 500 (retryable)", async () => {
    server.use(
      http.get(`${BASE}/v72/error`, () =>
        HttpResponse.json({ message: "Server error" }, { status: 500 }),
      ),
    );
    const result = await get(`${BASE}/v72/error`, { config });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.type).toBe("server_error");
      expect(result.error.retryable).toBe(true);
    }
  });
});

// ─── POST ────────────────────────────────────────────────────────────────────

describe("post()", () => {
  it("sends JSON body with Content-Type header", async () => {
    server.use(
      http.post(`${BASE}/v72/sessions`, ({ request }) => {
        expect(request.headers.get("content-type")).toMatch(/application\/json/);
        return HttpResponse.json({ id: "SESSION_1" }, { status: 201 });
      }),
    );
    const result = await post(
      `${BASE}/v72/sessions`,
      { amount: { currency: "EUR", value: 1000 } },
      { config },
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect((result.data as Record<string, unknown>).id).toBe("SESSION_1");
    }
  });

  it("sends auto-generated Idempotency-Key header on POST", async () => {
    server.use(
      http.post(`${BASE}/v72/sessions`, ({ request }) => {
        expect(request.headers.get("idempotency-key")).toBeTruthy();
        return HttpResponse.json({ id: "SESSION_IDEM" });
      }),
    );
    const result = await post(`${BASE}/v72/sessions`, {}, { config });
    expect(result.ok).toBe(true);
  });

  it("uses provided idempotencyKey", async () => {
    const customKey = "my-custom-key-999";
    server.use(
      http.post(`${BASE}/v72/payments`, ({ request }) => {
        expect(request.headers.get("idempotency-key")).toBe(customKey);
        return HttpResponse.json({ resultCode: "Authorised" });
      }),
    );
    const result = await post(`${BASE}/v72/payments`, {}, { config, idempotencyKey: customKey });
    expect(result.ok).toBe(true);
  });

  it("returns validation_error on 422 with errorCode in message", async () => {
    server.use(
      http.post(`${BASE}/v72/payments`, () =>
        HttpResponse.json(
          { message: "Required field missing: amount", errorCode: "130" },
          { status: 422 },
        ),
      ),
    );
    const result = await post(`${BASE}/v72/payments`, {}, { config });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.type).toBe("validation_error");
      expect(result.error.errorCode).toBe("130");
      expect(result.error.message).toBe("[130] Required field missing: amount");
    }
  });
});

// ─── PATCH ───────────────────────────────────────────────────────────────────

describe("patch()", () => {
  it("sends PATCH request with body", async () => {
    server.use(
      http.patch(`${BASE}/v72/paymentLinks/LINK_1`, () =>
        HttpResponse.json({ id: "LINK_1", status: "expired" }),
      ),
    );
    const result = await patch(
      `${BASE}/v72/paymentLinks/LINK_1`,
      { status: "expired" },
      { config },
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect((result.data as Record<string, unknown>).status).toBe("expired");
    }
  });
});

// ─── DELETE ──────────────────────────────────────────────────────────────────

describe("del()", () => {
  it("sends DELETE and returns ok on 200", async () => {
    server.use(
      http.delete(`${BASE}/v72/storedPaymentMethods/TOKEN_1`, () => HttpResponse.json({})),
    );
    const result = await del(`${BASE}/v72/storedPaymentMethods/TOKEN_1`, { config });
    expect(result.ok).toBe(true);
  });

  it("sends DELETE and handles 204 No Content", async () => {
    server.use(
      http.delete(
        "https://management-test.adyen.com/v3/merchants/M/payoutSettings/PS_1",
        () => new HttpResponse(null, { status: 204 }),
      ),
    );
    const result = await del(
      "https://management-test.adyen.com/v3/merchants/M/payoutSettings/PS_1",
      { config },
    );
    expect(result.ok).toBe(true);
  });
});

// ─── Retry logic ─────────────────────────────────────────────────────────────

describe("retry logic", () => {
  it("retries on 500 and succeeds on third attempt", async () => {
    let callCount = 0;
    server.use(
      http.post(`${BASE}/v72/flaky`, () => {
        callCount++;
        if (callCount < 3) {
          return HttpResponse.json({ message: "Server error" }, { status: 500 });
        }
        return HttpResponse.json({ ok: true });
      }),
    );
    const result = await post(`${BASE}/v72/flaky`, {}, { config: retryConfig });
    expect(result.ok).toBe(true);
    expect(callCount).toBe(3);
  });

  it("does not retry on 400 (non-retryable)", async () => {
    let callCount = 0;
    server.use(
      http.post(`${BASE}/v72/bad`, () => {
        callCount++;
        return HttpResponse.json({ message: "Bad request" }, { status: 400 });
      }),
    );
    const result = await post(`${BASE}/v72/bad`, {}, { config: retryConfig });
    expect(result.ok).toBe(false);
    expect(callCount).toBe(1);
  });

  it("does not retry on 401 (non-retryable)", async () => {
    let callCount = 0;
    server.use(
      http.post(`${BASE}/v72/unauth`, () => {
        callCount++;
        return HttpResponse.json({ message: "Unauthorized" }, { status: 401 });
      }),
    );
    const result = await post(`${BASE}/v72/unauth`, {}, { config: retryConfig });
    expect(result.ok).toBe(false);
    expect(callCount).toBe(1);
  });

  it("exhausts retries and returns final server_error", async () => {
    server.use(
      http.post(`${BASE}/v72/always-fail`, () =>
        HttpResponse.json({ message: "Always fails" }, { status: 500 }),
      ),
    );
    const result = await post(`${BASE}/v72/always-fail`, {}, { config: retryConfig });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.type).toBe("server_error");
    }
  });

  it("retries on 429 and succeeds on third attempt", async () => {
    let callCount = 0;
    server.use(
      http.post(`${BASE}/v72/rate-limited`, () => {
        callCount++;
        if (callCount < 3) {
          return HttpResponse.json({ message: "Too many requests" }, { status: 429 });
        }
        return HttpResponse.json({ success: true });
      }),
    );
    const result = await post(`${BASE}/v72/rate-limited`, {}, { config: retryConfig });
    expect(result.ok).toBe(true);
    expect(callCount).toBe(3);
  });
});

// ─── Telemetry ───────────────────────────────────────────────────────────────

describe("telemetry", () => {
  it("emits request.start and request.stop events", async () => {
    server.use(http.get(`${BASE}/v72/telemetry-test`, () => HttpResponse.json({ ok: true })));
    const events: string[] = [];
    const unsubscribe = addTelemetryHandler((event) => events.push(event.type));
    await get(`${BASE}/v72/telemetry-test`, { config });
    unsubscribe();
    expect(events).toContain("request.start");
    expect(events).toContain("request.stop");
  });

  it("stop event includes numeric durationMs", async () => {
    server.use(http.get(`${BASE}/v72/timing`, () => HttpResponse.json({})));
    const stops: { durationMs?: number }[] = [];
    const unsubscribe = addTelemetryHandler((event) => {
      if (event.type === "request.stop") {
        stops.push(event);
      }
    });
    await get(`${BASE}/v72/timing`, { config });
    unsubscribe();
    expect(stops).toHaveLength(1);
    expect(typeof stops[0]?.durationMs).toBe("number");
  });

  it("unsubscribe stops receiving events", async () => {
    server.use(http.get(`${BASE}/v72/unsub-test`, () => HttpResponse.json({})));
    const events: string[] = [];
    const unsubscribe = addTelemetryHandler(() => events.push("event"));
    unsubscribe();
    await get(`${BASE}/v72/unsub-test`, { config });
    expect(events).toHaveLength(0);
  });

  it("handler exception does not crash the request", async () => {
    server.use(http.get(`${BASE}/v72/crash-handler`, () => HttpResponse.json({ ok: true })));
    const unsubscribe = addTelemetryHandler(() => {
      throw new Error("telemetry crash");
    });
    const result = await get(`${BASE}/v72/crash-handler`, { config });
    unsubscribe();
    expect(result.ok).toBe(true);
  });
});
