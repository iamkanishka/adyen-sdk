import { describe, expect, it } from "vitest";

import { AdyenError, buildConfig, urls, ok, err } from "../src/types.js";

// ─── AdyenError ──────────────────────────────────────────────────────────────

describe("AdyenError", () => {
  describe("constructor", () => {
    it("sets all fields", () => {
      const e = new AdyenError({
        type: "auth_error",
        message: "Unauthorized",
        status: 401,
        errorCode: "000",
        pspReference: "PSP123",
        raw: { message: "Unauthorized" },
        retryable: false,
      });
      expect(e.type).toBe("auth_error");
      expect(e.status).toBe(401);
      expect(e.errorCode).toBe("000");
      expect(e.pspReference).toBe("PSP123");
      expect(e.retryable).toBe(false);
      expect(e.name).toBe("AdyenError");
    });

    it("includes errorCode in message when present", () => {
      const e = new AdyenError({ type: "api_error", message: "Bad request", errorCode: "130" });
      expect(e.message).toBe("[130] Bad request");
    });

    it("omits code prefix when errorCode is null", () => {
      const e = new AdyenError({ type: "server_error", message: "Server error" });
      expect(e.message).toBe("Server error");
    });

    it("defaults optional fields to null/false", () => {
      const e = new AdyenError({ type: "api_error", message: "err" });
      expect(e.status).toBeNull();
      expect(e.errorCode).toBeNull();
      expect(e.pspReference).toBeNull();
      expect(e.raw).toBeNull();
      expect(e.retryable).toBe(false);
    });

    it("is instanceof Error and instanceof AdyenError", () => {
      const e = new AdyenError({ type: "api_error", message: "err" });
      expect(e).toBeInstanceOf(Error);
      expect(e).toBeInstanceOf(AdyenError);
    });
  });

  describe("fromResponse", () => {
    it("classifies 401 as auth_error non-retryable", () => {
      const e = AdyenError.fromResponse({ message: "Unauthorized" }, 401);
      expect(e.type).toBe("auth_error");
      expect(e.retryable).toBe(false);
      expect(e.status).toBe(401);
    });
    it("classifies 403 as auth_error", () => {
      expect(AdyenError.fromResponse({ message: "Forbidden" }, 403).type).toBe("auth_error");
    });
    it("classifies 404 as not_found non-retryable", () => {
      const e = AdyenError.fromResponse({ message: "Not found" }, 404);
      expect(e.type).toBe("not_found");
      expect(e.retryable).toBe(false);
    });
    it("classifies 422 as validation_error non-retryable", () => {
      const e = AdyenError.fromResponse({ message: "Invalid" }, 422);
      expect(e.type).toBe("validation_error");
      expect(e.retryable).toBe(false);
    });
    it("classifies 429 as rate_limited retryable", () => {
      const e = AdyenError.fromResponse({ message: "Rate limit" }, 429);
      expect(e.type).toBe("rate_limited");
      expect(e.retryable).toBe(true);
    });
    it("classifies 500 as server_error retryable", () => {
      const e = AdyenError.fromResponse({ message: "Server error" }, 500);
      expect(e.type).toBe("server_error");
      expect(e.retryable).toBe(true);
    });
    it("classifies 503 as server_error retryable", () => {
      const e = AdyenError.fromResponse({ message: "Unavailable" }, 503);
      expect(e.type).toBe("server_error");
      expect(e.retryable).toBe(true);
    });
    it("classifies 400 as api_error non-retryable", () => {
      const e = AdyenError.fromResponse({ message: "Bad request" }, 400);
      expect(e.type).toBe("api_error");
      expect(e.retryable).toBe(false);
    });
    it("extracts errorCode from body", () => {
      expect(AdyenError.fromResponse({ message: "err", errorCode: "101" }, 422).errorCode).toBe(
        "101",
      );
    });
    it("extracts pspReference from body", () => {
      expect(
        AdyenError.fromResponse({ message: "err", pspReference: "PSP123" }, 400).pspReference,
      ).toBe("PSP123");
    });
    it("stores raw body", () => {
      const body = { message: "err", extra: "data" };
      expect(AdyenError.fromResponse(body, 500).raw).toEqual(body);
    });
    it("falls back to Unknown error when message missing", () => {
      expect(AdyenError.fromResponse({}, 500).message).toBe("Unknown error");
    });
    it("uses detail field as fallback", () => {
      expect(AdyenError.fromResponse({ detail: "Missing field" }, 422).message).toBe(
        "Missing field",
      );
    });
  });

  describe("static constructors", () => {
    it("network() sets type and retryable=true by default", () => {
      const e = AdyenError.network("Connection refused");
      expect(e.type).toBe("network_error");
      expect(e.retryable).toBe(true);
    });
    it("network() supports non-retryable override", () => {
      expect(AdyenError.network("DNS failure", false).retryable).toBe(false);
    });
    it("timeout() is retryable", () => {
      const e = AdyenError.timeout();
      expect(e.type).toBe("timeout");
      expect(e.retryable).toBe(true);
    });
    it("config() is non-retryable", () => {
      const e = AdyenError.config("Missing apiKey");
      expect(e.type).toBe("config_error");
      expect(e.retryable).toBe(false);
    });
    it("webhookValidation() creates correct type", () => {
      const e = AdyenError.webhookValidation("HMAC mismatch");
      expect(e.type).toBe("webhook_validation_error");
      expect(e.retryable).toBe(false);
      expect(e.message).toBe("HMAC mismatch");
    });
  });
});

// ─── Result helpers ──────────────────────────────────────────────────────────

describe("Result helpers", () => {
  it("ok() wraps data", () => {
    const result = ok({ id: "123" });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data).toEqual({ id: "123" });
    }
  });

  it("err() wraps error", () => {
    const error = AdyenError.config("bad config");
    const result = err(error);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toBe(error);
    }
  });

  it("discriminates correctly", () => {
    const success = ok("data");
    const failure = err(AdyenError.config("err"));
    if (success.ok) {
      expect(success.data).toBe("data");
    }
    if (!failure.ok) {
      expect(failure.error.type).toBe("config_error");
    }
  });
});

// ─── buildConfig ─────────────────────────────────────────────────────────────

describe("buildConfig", () => {
  it("throws on empty apiKey", () => {
    expect(() => buildConfig({ apiKey: "" })).toThrow("apiKey is required");
  });

  it("applies all defaults", () => {
    const c = buildConfig({ apiKey: "test_key" });
    expect(c.environment).toBe("test");
    expect(c.timeout).toBe(30_000);
    expect(c.connectTimeout).toBe(10_000);
    expect(c.maxRetries).toBe(3);
    expect(c.retryDelay).toBe(500);
    expect(c.checkoutApiVersion).toBe("72");
    expect(c.managementApiVersion).toBe("3");
    expect(c.balancePlatformApiVersion).toBe("2");
    expect(c.transferApiVersion).toBe("4");
    expect(c.legalEntityApiVersion).toBe("4");
    expect(c.capitalApiVersion).toBe("1");
    expect(c.binLookupApiVersion).toBe("54");
    expect(c.disputesApiVersion).toBe("30");
    expect(c.payoutApiVersion).toBe("68");
    expect(c.recurringApiVersion).toBe("68");
    expect(c.classicPaymentApiVersion).toBe("68");
    expect(c.classicAccountApiVersion).toBe("6");
    expect(c.classicFundApiVersion).toBe("6");
    expect(c.cloudDeviceApiVersion).toBe("1");
    expect(c.foreignExchangeApiVersion).toBe("1");
    expect(c.openBankingApiVersion).toBe("1");
  });

  it("accepts live environment", () => {
    expect(buildConfig({ apiKey: "k", environment: "live" }).environment).toBe("live");
  });

  it("rejects invalid environment", () => {
    expect(() => buildConfig({ apiKey: "k", environment: "staging" as "test" | "live" })).toThrow(
      "Invalid environment",
    );
  });

  it("allows API version overrides", () => {
    expect(buildConfig({ apiKey: "k", checkoutApiVersion: "71" }).checkoutApiVersion).toBe("71");
  });

  it("allows timeout override", () => {
    expect(buildConfig({ apiKey: "k", timeout: 60_000 }).timeout).toBe(60_000);
  });

  it("preserves all provided optional fields", () => {
    const c = buildConfig({ apiKey: "k", merchantAccount: "MERCH_1", webhookHmacKey: "abc123" });
    expect(c.merchantAccount).toBe("MERCH_1");
    expect(c.webhookHmacKey).toBe("abc123");
  });
});

// ─── URL builders ─────────────────────────────────────────────────────────────

describe("urls", () => {
  const testCfg = buildConfig({ apiKey: "k" });
  const liveCfg = buildConfig({ apiKey: "k", environment: "live" });

  it("checkout — test URL with version", () => {
    expect(urls.checkout(testCfg)).toBe("https://checkout-test.adyen.com/v72");
  });
  it("checkout — live URL", () => {
    expect(urls.checkout(liveCfg)).toContain("checkout-live.adyen.com");
  });
  it("management — test URL", () => {
    expect(urls.management(testCfg)).toBe("https://management-test.adyen.com/v3");
  });
  it("balancePlatform — test URL has bcl prefix + v2", () => {
    expect(urls.balancePlatform(testCfg)).toContain("/bcl/v2");
  });
  it("transfers — test URL has btl prefix + v4", () => {
    expect(urls.transfers(testCfg)).toContain("/btl/v4");
  });
  it("legalEntity — test URL has lem prefix + v4", () => {
    expect(urls.legalEntity(testCfg)).toContain("/lem/v4");
  });
  it("capital — test URL", () => {
    expect(urls.capital(testCfg)).toContain("capital-test.adyen.com");
  });
  it("payment — pal-test URL with Payment namespace", () => {
    expect(urls.payment(testCfg)).toContain("/Payment/v68");
  });
  it("payout — Payout namespace", () => {
    expect(urls.payout(testCfg)).toContain("/Payout/v68");
  });
  it("binLookup — BinLookup namespace", () => {
    expect(urls.binLookup(testCfg)).toContain("/BinLookup/v54");
  });
  it("disputes — DisputeService URL", () => {
    expect(urls.disputes(testCfg)).toContain("ca-test.adyen.com");
    expect(urls.disputes(testCfg)).toContain("/DisputeService/v30");
  });
  it("foreignExchange — /fx/v1", () => {
    expect(urls.foreignExchange(testCfg)).toContain("/fx/v1");
  });
  it("openBanking — /openbanking/v1", () => {
    expect(urls.openBanking(testCfg)).toContain("/openbanking/v1");
  });
  it("sessionAuth — /sessionauth/v1", () => {
    expect(urls.sessionAuth(testCfg)).toContain("/sessionauth/v1");
  });
  it("terminalSync — no version suffix on test", () => {
    expect(urls.terminalSync(testCfg)).toBe("https://terminal-api-test.adyen.com");
  });
  it("terminalSync — live", () => {
    expect(urls.terminalSync(liveCfg)).toBe("https://terminal-api-live.adyen.com");
  });
  it("postfm — test URL", () => {
    expect(urls.postfm(testCfg)).toContain("postfm-test.adyen.com");
    expect(urls.postfm(testCfg)).toContain("/postfmapi/terminal/v1");
  });
  it("postfm — live URL", () => {
    expect(urls.postfm(liveCfg)).toContain("postfm-live.adyen.com");
  });

  describe("live vs test switching for major services", () => {
    const services = [
      "checkout",
      "management",
      "balancePlatform",
      "transfers",
      "legalEntity",
      "capital",
    ] as const;
    for (const svc of services) {
      it(`${svc} switches correctly`, () => {
        const testUrl = urls[svc](testCfg);
        const liveUrl = urls[svc](liveCfg);
        expect(testUrl).toContain("-test");
        expect(liveUrl).toContain("-live");
        expect(testUrl).not.toContain("-live");
        expect(liveUrl).not.toContain("-test");
      });
    }
  });
});
