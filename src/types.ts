// ─── Amount ────────────────────────────────────────────────────────────────────

/** ISO-4217 currency code + minor-unit value pair used across all Adyen APIs. */
export interface Amount {
  /** ISO-4217 three-letter currency code (e.g. "EUR", "USD"). */
  readonly currency: string;
  /** Amount in minor units (e.g. 1000 = 10.00 EUR). */
  readonly value: number;
}

// ─── Error types ────────────────────────────────────────────────────────────

export type ErrorType =
  | "auth_error"
  | "validation_error"
  | "not_found"
  | "api_error"
  | "rate_limited"
  | "server_error"
  | "network_error"
  | "timeout"
  | "config_error"
  | "webhook_validation_error";

/** Structured error returned by every AdyenClient API call. */
export class AdyenError extends Error {
  public readonly type: ErrorType;
  public readonly status: number | null;
  public readonly errorCode: string | null;
  public readonly pspReference: string | null;
  public readonly raw: Record<string, unknown> | null;
  public readonly retryable: boolean;

  constructor(params: {
    type: ErrorType;
    message: string;
    status?: number | null;
    errorCode?: string | null;
    pspReference?: string | null;
    raw?: Record<string, unknown> | null;
    retryable?: boolean;
  }) {
    super(params.errorCode ? `[${params.errorCode}] ${params.message}` : params.message);
    this.name = "AdyenError";
    this.type = params.type;
    this.status = params.status ?? null;
    this.errorCode = params.errorCode ?? null;
    this.pspReference = params.pspReference ?? null;
    this.raw = params.raw ?? null;
    this.retryable = params.retryable ?? false;

    // Preserve prototype chain
    Object.setPrototypeOf(this, new.target.prototype);
  }

  /** Build from an Adyen API error response body + HTTP status. */
  static fromResponse(body: Record<string, unknown>, status: number): AdyenError {
    return new AdyenError({
      type: classifyStatus(status),
      status,
      message: extractMessage(body),
      errorCode: nullableString(body.errorCode ?? body.errorType),
      pspReference: nullableString(body.pspReference),
      raw: body,
      retryable: isRetryable(status),
    });
  }

  static network(message: string, retryable = true): AdyenError {
    return new AdyenError({ type: "network_error", message, retryable });
  }

  static timeout(): AdyenError {
    return new AdyenError({
      type: "timeout",
      message: "Request timed out",
      retryable: true,
    });
  }

  static config(message: string): AdyenError {
    return new AdyenError({ type: "config_error", message, retryable: false });
  }

  static webhookValidation(message: string): AdyenError {
    return new AdyenError({ type: "webhook_validation_error", message, retryable: false });
  }
}

/** Safely extracts a string message from an Adyen error response body. */
function extractMessage(body: Record<string, unknown>): string {
  const msg = body.message;
  const detail = body.detail;
  if (typeof msg === "string" && msg.length > 0) {
    return msg;
  }
  if (typeof detail === "string" && detail.length > 0) {
    return detail;
  }
  return "Unknown error";
}

function classifyStatus(status: number): ErrorType {
  if (status === 401 || status === 403) {
    return "auth_error";
  }
  if (status === 404) {
    return "not_found";
  }
  if (status === 422) {
    return "validation_error";
  }
  if (status === 429) {
    return "rate_limited";
  }
  if (status >= 500) {
    return "server_error";
  }
  return "api_error";
}

function isRetryable(status: number): boolean {
  return status === 429 || status >= 500;
}

function nullableString(val: unknown): string | null {
  if (typeof val === "string" && val.length > 0) {
    return val;
  }
  return null;
}

// ─── Result type ────────────────────────────────────────────────────────────

/** Discriminated union result — every API call returns `Result<T>`. */
export type Result<T> = { ok: true; data: T } | { ok: false; error: AdyenError };

export function ok<T>(data: T): Result<T> {
  return { ok: true, data };
}

export function err(error: AdyenError): Result<never> {
  return { ok: false, error };
}

// ─── Configuration ──────────────────────────────────────────────────────────

/** Adyen environment. */
export type Environment = "test" | "live";

/** Full configuration object used by all API clients. */
export interface AdyenConfig {
  /** Adyen API key (X-API-Key header). Required. */
  readonly apiKey: string;
  /** Target environment. Default: "test". */
  readonly environment: Environment;
  /** Default merchant account code. */
  readonly merchantAccount?: string;
  /** HTTP receive timeout in milliseconds. Default: 30_000. */
  readonly timeout: number;
  /** TCP connect timeout in milliseconds. Default: 10_000. */
  readonly connectTimeout: number;
  /** Maximum retry attempts on 5xx / 429. Default: 3. */
  readonly maxRetries: number;
  /** Initial retry backoff in ms (doubles each attempt). Default: 500. */
  readonly retryDelay: number;
  /** HMAC key for webhook signature validation. */
  readonly webhookHmacKey?: string;
  /** Checkout API version. Default: "72". */
  readonly checkoutApiVersion: string;
  /** Management API version. Default: "3". */
  readonly managementApiVersion: string;
  /** Balance Platform API version. Default: "2". */
  readonly balancePlatformApiVersion: string;
  /** Transfers API version. Default: "4". */
  readonly transferApiVersion: string;
  /** Legal Entity API version. Default: "4". */
  readonly legalEntityApiVersion: string;
  /** Capital API version. Default: "1". */
  readonly capitalApiVersion: string;
  /** BinLookup API version. Default: "54". */
  readonly binLookupApiVersion: string;
  /** Disputes API version. Default: "30". */
  readonly disputesApiVersion: string;
  /** Payout API version. Default: "68". */
  readonly payoutApiVersion: string;
  /** Recurring API version. Default: "68". */
  readonly recurringApiVersion: string;
  /** Classic Payment API version. Default: "68". */
  readonly classicPaymentApiVersion: string;
  /** Classic Account API version. Default: "6". */
  readonly classicAccountApiVersion: string;
  /** Classic Fund API version. Default: "6". */
  readonly classicFundApiVersion: string;
  /** Cloud Device API version. Default: "1". */
  readonly cloudDeviceApiVersion: string;
  /** Foreign Exchange API version. Default: "1". */
  readonly foreignExchangeApiVersion: string;
  /** Open Banking API version. Default: "1". */
  readonly openBankingApiVersion: string;
}

/** Partial config provided by the user; defaults are applied. */
export type AdyenConfigInput = { readonly apiKey: string } & Partial<Omit<AdyenConfig, "apiKey">>;

const DEFAULTS: Omit<AdyenConfig, "apiKey"> = {
  environment: "test",
  timeout: 30_000,
  connectTimeout: 10_000,
  maxRetries: 3,
  retryDelay: 500,
  checkoutApiVersion: "72",
  managementApiVersion: "3",
  balancePlatformApiVersion: "2",
  transferApiVersion: "4",
  legalEntityApiVersion: "4",
  capitalApiVersion: "1",
  binLookupApiVersion: "54",
  disputesApiVersion: "30",
  payoutApiVersion: "68",
  recurringApiVersion: "68",
  classicPaymentApiVersion: "68",
  classicAccountApiVersion: "6",
  classicFundApiVersion: "6",
  cloudDeviceApiVersion: "1",
  foreignExchangeApiVersion: "1",
  openBankingApiVersion: "1",
};

/** Build a complete config from user input, applying defaults. */
export function buildConfig(input: AdyenConfigInput): AdyenConfig {
  if (!input.apiKey || input.apiKey.trim() === "") {
    throw AdyenError.config("apiKey is required and cannot be empty");
  }
  const env = input.environment as string | undefined;
  if (env !== undefined && env !== "test" && env !== "live") {
    throw AdyenError.config(`Invalid environment "${env}". Must be "test" or "live"`);
  }
  return { ...DEFAULTS, ...input };
}

// ─── URL builders ───────────────────────────────────────────────────────────

const LIVE_HOSTS = {
  checkout: "https://checkout-live.adyen.com/v{version}",
  management: "https://management-live.adyen.com/v{version}",
  payment: "https://pal-live.adyen.com/pal/servlet/Payment/v{version}",
  payout: "https://pal-live.adyen.com/pal/servlet/Payout/v{version}",
  recurring: "https://pal-live.adyen.com/pal/servlet/Recurring/v{version}",
  binLookup: "https://pal-live.adyen.com/pal/servlet/BinLookup/v{version}",
  disputes: "https://ca-live.adyen.com/ca/services/DisputeService/v{version}",
  balancePlatform: "https://balanceplatform-api-live.adyen.com/bcl/v{version}",
  transfers: "https://balanceplatform-api-live.adyen.com/btl/v{version}",
  legalEntity: "https://kyc-live.adyen.com/lem/v{version}",
  capital: "https://capital-live.adyen.com/v{version}",
  foreignExchange: "https://balanceplatform-api-live.adyen.com/fx/v{version}",
  openBanking: "https://balanceplatform-api-live.adyen.com/openbanking/v{version}",
  sessionAuth: "https://balanceplatform-api-live.adyen.com/sessionauth/v1",
  cloudDevice: "https://terminal-api-live.adyen.com/v{version}",
  terminalSync: "https://terminal-api-live.adyen.com",
  classicAccount: "https://cal-live.adyen.com/cal/services/Account/v{version}",
  classicFund: "https://cal-live.adyen.com/cal/services/Fund/v{version}",
  classicHop: "https://cal-live.adyen.com/cal/services/Hop/v{version}",
  classicNotificationConfig: "https://cal-live.adyen.com/cal/services/Notification/v{version}",
  softpos: "https://terminal-api-live.adyen.com/v{version}",
  postfm: "https://postfm-live.adyen.com/postfmapi/terminal/v1",
} as const;

const TEST_HOSTS = {
  checkout: "https://checkout-test.adyen.com/v{version}",
  management: "https://management-test.adyen.com/v{version}",
  payment: "https://pal-test.adyen.com/pal/servlet/Payment/v{version}",
  payout: "https://pal-test.adyen.com/pal/servlet/Payout/v{version}",
  recurring: "https://pal-test.adyen.com/pal/servlet/Recurring/v{version}",
  binLookup: "https://pal-test.adyen.com/pal/servlet/BinLookup/v{version}",
  disputes: "https://ca-test.adyen.com/ca/services/DisputeService/v{version}",
  balancePlatform: "https://balanceplatform-api-test.adyen.com/bcl/v{version}",
  transfers: "https://balanceplatform-api-test.adyen.com/btl/v{version}",
  legalEntity: "https://kyc-test.adyen.com/lem/v{version}",
  capital: "https://capital-test.adyen.com/v{version}",
  foreignExchange: "https://balanceplatform-api-test.adyen.com/fx/v{version}",
  openBanking: "https://balanceplatform-api-test.adyen.com/openbanking/v{version}",
  sessionAuth: "https://balanceplatform-api-test.adyen.com/sessionauth/v1",
  cloudDevice: "https://terminal-api-test.adyen.com/v{version}",
  terminalSync: "https://terminal-api-test.adyen.com",
  classicAccount: "https://cal-test.adyen.com/cal/services/Account/v{version}",
  classicFund: "https://cal-test.adyen.com/cal/services/Fund/v{version}",
  classicHop: "https://cal-test.adyen.com/cal/services/Hop/v{version}",
  classicNotificationConfig: "https://cal-test.adyen.com/cal/services/Notification/v{version}",
  softpos: "https://terminal-api-test.adyen.com/v{version}",
  postfm: "https://postfm-test.adyen.com/postfmapi/terminal/v1",
} as const;

type HostKey = keyof typeof LIVE_HOSTS;

function buildUrl(env: Environment, service: HostKey, version: string): string {
  const hosts = env === "live" ? LIVE_HOSTS : TEST_HOSTS;
  return hosts[service].replace("{version}", version);
}

export const urls = {
  checkout: (c: AdyenConfig): string => buildUrl(c.environment, "checkout", c.checkoutApiVersion),
  management: (c: AdyenConfig): string =>
    buildUrl(c.environment, "management", c.managementApiVersion),
  payment: (c: AdyenConfig): string =>
    buildUrl(c.environment, "payment", c.classicPaymentApiVersion),
  payout: (c: AdyenConfig): string => buildUrl(c.environment, "payout", c.payoutApiVersion),
  recurring: (c: AdyenConfig): string =>
    buildUrl(c.environment, "recurring", c.recurringApiVersion),
  binLookup: (c: AdyenConfig): string =>
    buildUrl(c.environment, "binLookup", c.binLookupApiVersion),
  disputes: (c: AdyenConfig): string => buildUrl(c.environment, "disputes", c.disputesApiVersion),
  balancePlatform: (c: AdyenConfig): string =>
    buildUrl(c.environment, "balancePlatform", c.balancePlatformApiVersion),
  transfers: (c: AdyenConfig): string => buildUrl(c.environment, "transfers", c.transferApiVersion),
  legalEntity: (c: AdyenConfig): string =>
    buildUrl(c.environment, "legalEntity", c.legalEntityApiVersion),
  capital: (c: AdyenConfig): string => buildUrl(c.environment, "capital", c.capitalApiVersion),
  foreignExchange: (c: AdyenConfig): string =>
    buildUrl(c.environment, "foreignExchange", c.foreignExchangeApiVersion),
  openBanking: (c: AdyenConfig): string =>
    buildUrl(c.environment, "openBanking", c.openBankingApiVersion),
  sessionAuth: (c: AdyenConfig): string =>
    (c.environment === "live" ? LIVE_HOSTS : TEST_HOSTS).sessionAuth,
  cloudDevice: (c: AdyenConfig): string =>
    buildUrl(c.environment, "cloudDevice", c.cloudDeviceApiVersion),
  terminalSync: (c: AdyenConfig): string =>
    (c.environment === "live" ? LIVE_HOSTS : TEST_HOSTS).terminalSync,
  classicAccount: (c: AdyenConfig): string =>
    buildUrl(c.environment, "classicAccount", c.classicAccountApiVersion),
  classicFund: (c: AdyenConfig): string =>
    buildUrl(c.environment, "classicFund", c.classicFundApiVersion),
  classicHop: (c: AdyenConfig): string =>
    buildUrl(c.environment, "classicHop", c.classicFundApiVersion),
  classicNotificationConfig: (c: AdyenConfig): string =>
    buildUrl(c.environment, "classicNotificationConfig", c.classicAccountApiVersion),
  postfm: (c: AdyenConfig): string => (c.environment === "live" ? LIVE_HOSTS : TEST_HOSTS).postfm,
  softpos: (c: AdyenConfig): string => buildUrl(c.environment, "softpos", "3"),
};
