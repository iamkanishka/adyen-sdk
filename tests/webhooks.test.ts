import { createHmac } from "node:crypto";
import { EventEmitter } from "node:events";
import type { IncomingMessage, ServerResponse } from "node:http";

import { describe, expect, it } from "vitest";

import {
  computeHmac,
  validateHmac,
  validateBalancePlatformHmac,
  parseWebhookBody,
  validateAllHmac,
  dispatch,
  process,
  createWebhookMiddleware,
  EventCode,
  type NotificationItem,
  type WebhookPayload,
} from "../src/webhooks/index.js";
import { AdyenError } from "../src/types.js";

// ─── Fixtures ────────────────────────────────────────────────────────────────

const HMAC_KEY = "44782DEF547AAA06C910C43932B1EB0C71FC68D9D0C057550C48EC2ACF6BA056";

function makeItem(overrides: Partial<NotificationItem> = {}): NotificationItem {
  return {
    pspReference: "TEST_PSP_001",
    originalReference: "",
    merchantAccountCode: "TestMerchant",
    merchantReference: "order-001",
    amount: { value: 1000, currency: "EUR" },
    eventCode: "AUTHORISATION",
    success: "true",
    additionalData: {},
    ...overrides,
  };
}

function makeSignedItem(overrides: Partial<NotificationItem> = {}): NotificationItem {
  const item = makeItem(overrides);
  const sig = computeHmac(item, HMAC_KEY);
  return { ...item, additionalData: { ...item.additionalData, hmacSignature: sig } };
}

function makePayload(items: NotificationItem[]): WebhookPayload {
  return {
    live: "false",
    notificationItems: items.map((item) => ({ NotificationRequestItem: item })),
  };
}

// ─── computeHmac ─────────────────────────────────────────────────────────────

describe("computeHmac", () => {
  it("returns a non-empty base64 string", () => {
    const sig = computeHmac(makeItem(), HMAC_KEY);
    expect(typeof sig).toBe("string");
    expect(sig.length).toBeGreaterThan(0);
  });

  it("produces deterministic output for the same item + key", () => {
    const item = makeItem();
    expect(computeHmac(item, HMAC_KEY)).toBe(computeHmac(item, HMAC_KEY));
  });

  it("differs for different items", () => {
    const a = makeItem({ pspReference: "PSP_A" });
    const b = makeItem({ pspReference: "PSP_B" });
    expect(computeHmac(a, HMAC_KEY)).not.toBe(computeHmac(b, HMAC_KEY));
  });

  it("differs for different keys", () => {
    const item = makeItem();
    const OTHER_KEY = "AAAA2DEF547AAA06C910C43932B1EB0C71FC68D9D0C057550C48EC2ACF6BA056";
    expect(computeHmac(item, HMAC_KEY)).not.toBe(computeHmac(item, OTHER_KEY));
  });

  it("matches a reference HMAC-SHA256 computed independently", () => {
    const item = makeItem();
    const signingString = [
      item.pspReference,
      item.originalReference ?? "",
      item.merchantAccountCode,
      item.merchantReference,
      String(item.amount.value),
      item.amount.currency,
      item.eventCode,
      item.success,
    ].join(":");
    const keyBytes = Buffer.from(HMAC_KEY, "hex");
    const expected = createHmac("sha256", keyBytes).update(signingString, "utf8").digest("base64");
    expect(computeHmac(item, HMAC_KEY)).toBe(expected);
  });

  it("handles missing optional fields gracefully", () => {
    const baseItem = makeItem();
    const item = { ...baseItem } as {
      -readonly [K in keyof typeof baseItem]: (typeof baseItem)[K];
    };
    delete item.originalReference;
    expect(() => computeHmac(item, HMAC_KEY)).not.toThrow();
  });
});

// ─── validateHmac ────────────────────────────────────────────────────────────

describe("validateHmac", () => {
  it("returns true for a correctly signed item", () => {
    const signed = makeSignedItem();
    expect(validateHmac(signed, HMAC_KEY)).toBe(true);
  });

  it("returns false when hmacSignature is absent", () => {
    const item = makeItem({ additionalData: {} });
    expect(validateHmac(item, HMAC_KEY)).toBe(false);
  });

  it("returns false for a tampered signature", () => {
    const item = makeSignedItem();
    const tampered: NotificationItem = {
      ...item,
      additionalData: { ...item.additionalData, hmacSignature: "bad==" },
    };
    expect(validateHmac(tampered, HMAC_KEY)).toBe(false);
  });

  it("returns false when item fields are modified after signing", () => {
    const signed = makeSignedItem();
    const modified: NotificationItem = { ...signed, pspReference: "DIFFERENT" };
    expect(validateHmac(modified, HMAC_KEY)).toBe(false);
  });

  it("returns false for a different key", () => {
    const signed = makeSignedItem();
    const WRONG_KEY = "AAAA2DEF547AAA06C910C43932B1EB0C71FC68D9D0C057550C48EC2ACF6BA056";
    expect(validateHmac(signed, WRONG_KEY)).toBe(false);
  });

  it("is constant-time safe — returns false not throw for mismatched length", () => {
    const item: NotificationItem = {
      ...makeItem(),
      additionalData: { hmacSignature: "dG9vc2hvcnQ=" }, // "tooshort"
    };
    expect(() => validateHmac(item, HMAC_KEY)).not.toThrow();
    expect(validateHmac(item, HMAC_KEY)).toBe(false);
  });
});

// ─── validateBalancePlatformHmac ─────────────────────────────────────────────

describe("validateBalancePlatformHmac", () => {
  it("returns true for a correctly signed raw body", () => {
    const rawBody = JSON.stringify({ eventType: "balancePlatform.transfer.created" });
    const keyBytes = Buffer.from(HMAC_KEY, "hex");
    const expectedHmac = createHmac("sha256", keyBytes).update(rawBody, "utf8").digest("base64");
    expect(validateBalancePlatformHmac(rawBody, expectedHmac, HMAC_KEY)).toBe(true);
  });

  it("returns false for a tampered body", () => {
    const rawBody = JSON.stringify({ eventType: "balancePlatform.transfer.created" });
    const keyBytes = Buffer.from(HMAC_KEY, "hex");
    const expectedHmac = createHmac("sha256", keyBytes).update(rawBody, "utf8").digest("base64");
    expect(validateBalancePlatformHmac(rawBody + "tampered", expectedHmac, HMAC_KEY)).toBe(false);
  });

  it("returns false for a bad HMAC", () => {
    const rawBody = JSON.stringify({ test: true });
    expect(validateBalancePlatformHmac(rawBody, "bad==", HMAC_KEY)).toBe(false);
  });
});

// ─── parseWebhookBody ────────────────────────────────────────────────────────

describe("parseWebhookBody", () => {
  it("parses a valid JSON webhook body", () => {
    const item = makeItem();
    const payload = makePayload([item]);
    const parsed = parseWebhookBody(JSON.stringify(payload));
    expect(parsed.live).toBe("false");
    expect(parsed.notificationItems).toHaveLength(1);
    expect(parsed.notificationItems[0]?.NotificationRequestItem.pspReference).toBe(
      item.pspReference,
    );
  });

  it("throws AdyenError on invalid JSON", () => {
    expect(() => parseWebhookBody("{broken")).toThrow(AdyenError);
    expect(() => parseWebhookBody("{broken")).toThrow("Invalid JSON");
  });

  it("throws AdyenError on empty string", () => {
    expect(() => parseWebhookBody("")).toThrow(AdyenError);
  });
});

// ─── validateAllHmac ─────────────────────────────────────────────────────────

describe("validateAllHmac", () => {
  it("passes silently when all items are correctly signed", () => {
    const payload = makePayload([makeSignedItem(), makeSignedItem({ eventCode: "CAPTURE" })]);
    expect(() => {
      validateAllHmac(payload, HMAC_KEY);
    }).not.toThrow();
  });

  it("throws AdyenError when any item has an invalid signature", () => {
    const validItem = makeSignedItem();
    const invalidItem = makeItem({ additionalData: { hmacSignature: "bad==" } });
    const payload = makePayload([validItem, invalidItem]);
    expect(() => {
      validateAllHmac(payload, HMAC_KEY);
    }).toThrow(AdyenError);
  });

  it("throws for a payload with no signature at all", () => {
    const payload = makePayload([makeItem()]);
    expect(() => {
      validateAllHmac(payload, HMAC_KEY);
    }).toThrow(AdyenError);
  });
});

// ─── dispatch ────────────────────────────────────────────────────────────────

describe("dispatch", () => {
  it("calls handler once per notification item", async () => {
    const calls: string[] = [];
    const payload = makePayload([
      makeSignedItem({ pspReference: "PSP_1" }),
      makeSignedItem({ pspReference: "PSP_2" }),
    ]);
    await dispatch(payload, (_, item) => {
      calls.push(item.pspReference);
    });
    expect(calls).toEqual(["PSP_1", "PSP_2"]);
  });

  it("passes eventCode and item to handler", async () => {
    const received: { code: string; psp: string }[] = [];
    const payload = makePayload([makeSignedItem({ eventCode: "CAPTURE", pspReference: "CAP_1" })]);
    await dispatch(payload, (code, item) => {
      received.push({ code, psp: item.pspReference });
    });
    expect(received).toEqual([{ code: "CAPTURE", psp: "CAP_1" }]);
  });

  it("continues dispatching after a handler exception", async () => {
    const calls: string[] = [];
    const payload = makePayload([
      makeSignedItem({ pspReference: "PSP_FIRST" }),
      makeSignedItem({ pspReference: "PSP_SECOND" }),
    ]);

    let first = true;
    await dispatch(payload, (_code, item) => {
      if (first) {
        first = false;
        throw new Error("handler crash");
      }
      calls.push(item.pspReference);
    });

    expect(calls).toEqual(["PSP_SECOND"]);
  });

  it("handles async handlers", async () => {
    const calls: string[] = [];
    const payload = makePayload([makeSignedItem({ eventCode: "AUTHORISATION" })]);
    await dispatch(payload, async (eventCode) => {
      await Promise.resolve();
      calls.push(eventCode);
    });
    expect(calls).toEqual(["AUTHORISATION"]);
  });
});

// ─── process ─────────────────────────────────────────────────────────────────

describe("process", () => {
  it("returns [accepted] for a valid signed payload", async () => {
    const raw = JSON.stringify(makePayload([makeSignedItem()]));
    const result = await process(raw, {
      hmacKey: HMAC_KEY,
      handler: () => undefined,
    });
    expect(result).toBe("[accepted]");
  });

  it("throws AdyenError for invalid HMAC", async () => {
    const raw = JSON.stringify(
      makePayload([makeItem({ additionalData: { hmacSignature: "bad==" } })]),
    );
    await expect(process(raw, { hmacKey: HMAC_KEY, handler: () => undefined })).rejects.toThrow(
      AdyenError,
    );
  });

  it("throws AdyenError for malformed JSON", async () => {
    await expect(
      process("{ bad json", { hmacKey: HMAC_KEY, handler: () => undefined }),
    ).rejects.toThrow(AdyenError);
  });

  it("skips HMAC validation when validateHmac is false", async () => {
    const raw = JSON.stringify(makePayload([makeItem()]));
    await expect(
      process(raw, { hmacKey: HMAC_KEY, validateHmac: false, handler: () => undefined }),
    ).resolves.toBe("[accepted]");
  });

  it("calls handler for each item when valid", async () => {
    const received: string[] = [];
    const items = ["AUTHORISATION", "CAPTURE", "REFUND"].map((code) =>
      makeSignedItem({ eventCode: code }),
    );
    const raw = JSON.stringify(makePayload(items));
    await process(raw, {
      hmacKey: HMAC_KEY,
      handler: (eventCode) => {
        received.push(eventCode);
      },
    });
    expect(received).toEqual(["AUTHORISATION", "CAPTURE", "REFUND"]);
  });
});

// ─── createWebhookMiddleware ──────────────────────────────────────────────────

function makeMockReq(body: string): IncomingMessage {
  const emitter = new EventEmitter() as IncomingMessage & EventEmitter;
  setImmediate(() => {
    emitter.emit("data", Buffer.from(body));
    emitter.emit("end");
  });
  return emitter;
}

function makeMockRes(): ServerResponse & {
  statusCode: number;
  body: string;
  headers: Record<string, string>;
} {
  const res = {
    statusCode: 200,
    body: "",
    headers: {} as Record<string, string>,
    setHeader(k: string, v: string) {
      this.headers[k] = v;
    },
    writeHead(code: number) {
      this.statusCode = code;
    },
    end(data: string) {
      this.body = data;
    },
  };
  return res as ServerResponse & {
    statusCode: number;
    body: string;
    headers: Record<string, string>;
  };
}

describe("createWebhookMiddleware", () => {
  it("responds 200 with [accepted] for valid signed payload", async () => {
    const rawBody = JSON.stringify(makePayload([makeSignedItem()]));
    const req = makeMockReq(rawBody);
    const res = makeMockRes();

    const middleware = createWebhookMiddleware({ hmacKey: HMAC_KEY, handler: () => undefined });
    await middleware(req, res);

    expect(res.statusCode).toBe(200);
    expect(JSON.parse(res.body)).toEqual({ notificationResponse: "[accepted]" });
  });

  it("responds 401 for invalid HMAC signature", async () => {
    const badItem = makeItem({ additionalData: { hmacSignature: "bad==" } });
    const rawBody = JSON.stringify(makePayload([badItem]));
    const req = makeMockReq(rawBody);
    const res = makeMockRes();

    const middleware = createWebhookMiddleware({ hmacKey: HMAC_KEY, handler: () => undefined });
    await middleware(req, res);

    expect(res.statusCode).toBe(401);
    const parsed = JSON.parse(res.body) as { error: string };
    expect(parsed.error).toContain("HMAC");
  });

  it("calls handler with correct event code and item", async () => {
    const received: { code: string; psp: string }[] = [];
    const signed = makeSignedItem({ eventCode: "CAPTURE", pspReference: "CAP_PSP" });
    const req = makeMockReq(JSON.stringify(makePayload([signed])));
    const res = makeMockRes();

    const middleware = createWebhookMiddleware({
      hmacKey: HMAC_KEY,
      handler: (code, item) => {
        received.push({ code, psp: item.pspReference });
      },
    });
    await middleware(req, res);

    expect(received).toEqual([{ code: "CAPTURE", psp: "CAP_PSP" }]);
  });

  it("skips HMAC validation when validateHmac is false", async () => {
    const unsigned = makeItem();
    const req = makeMockReq(JSON.stringify(makePayload([unsigned])));
    const res = makeMockRes();

    const middleware = createWebhookMiddleware({
      hmacKey: HMAC_KEY,
      validateHmac: false,
      handler: () => undefined,
    });
    await middleware(req, res);

    expect(res.statusCode).toBe(200);
  });

  it("reads body from req.body string when a body parser has already run", async () => {
    const signed = makeSignedItem();
    const rawBody = JSON.stringify(makePayload([signed]));
    const req = { body: rawBody } as IncomingMessage & { body: string };
    const res = makeMockRes();

    const middleware = createWebhookMiddleware({ hmacKey: HMAC_KEY, handler: () => undefined });
    await middleware(req, res);

    expect(res.statusCode).toBe(200);
  });

  it("responds 401 for unparseable JSON body", async () => {
    const req = makeMockReq("broken json {{{");
    const res = makeMockRes();

    const middleware = createWebhookMiddleware({ hmacKey: HMAC_KEY, handler: () => undefined });
    await middleware(req, res);

    expect(res.statusCode).toBe(401);
    const parsed = JSON.parse(res.body) as { error: string };
    expect(parsed.error).toContain("Invalid JSON");
  });

  it("handler exceptions are swallowed — middleware still responds 200", async () => {
    const signed = makeSignedItem();
    const req = makeMockReq(JSON.stringify(makePayload([signed])));
    const res = makeMockRes();

    const middleware = createWebhookMiddleware({
      hmacKey: HMAC_KEY,
      handler: () => {
        throw new TypeError("unexpected crash");
      },
    });
    const errors: unknown[] = [];
    await middleware(req, res, (err) => errors.push(err));

    expect(res.statusCode).toBe(200);
  });

  it("sets Content-Type: application/json on success", async () => {
    const req = makeMockReq(JSON.stringify(makePayload([makeSignedItem()])));
    const res = makeMockRes();
    await createWebhookMiddleware({ hmacKey: HMAC_KEY, handler: () => undefined })(req, res);
    expect(res.headers["Content-Type"]).toBe("application/json");
  });
});

// ─── EventCode constants ──────────────────────────────────────────────────────

describe("EventCode", () => {
  it("AUTHORISATION is correct", () => {
    expect(EventCode.AUTHORISATION).toBe("AUTHORISATION");
  });
  it("CHARGEBACK is correct", () => {
    expect(EventCode.CHARGEBACK).toBe("CHARGEBACK");
  });
  it("REFUND is correct", () => {
    expect(EventCode.REFUND).toBe("REFUND");
  });
  it("PAYOUT_THIRDPARTY is correct", () => {
    expect(EventCode.PAYOUT_THIRDPARTY).toBe("PAYOUT_THIRDPARTY");
  });

  it("contains all standard event codes", () => {
    const standardCodes = [
      "AUTHORISATION",
      "CAPTURE",
      "CANCELLATION",
      "REFUND",
      "CANCEL_OR_REFUND",
      "CAPTURE_FAILED",
      "EXPIRE",
      "REPORT_AVAILABLE",
      "TECHNICAL_CANCEL",
      "VOID_PENDING_REFUND",
    ];
    for (const code of standardCodes) {
      expect(Object.values(EventCode)).toContain(code);
    }
  });

  it("contains all dispute event codes", () => {
    const disputeCodes = [
      "CHARGEBACK",
      "CHARGEBACK_REVERSED",
      "NOTIFICATION_OF_CHARGEBACK",
      "NOTIFICATION_OF_FRAUD",
      "SECOND_CHARGEBACK",
      "REQUEST_FOR_INFORMATION",
    ];
    for (const code of disputeCodes) {
      expect(Object.values(EventCode)).toContain(code);
    }
  });

  it("is a const object with string values", () => {
    for (const value of Object.values(EventCode)) {
      expect(typeof value).toBe("string");
    }
  });
});
