import { beforeAll, describe, expect, it } from "vitest";

import { AdyenClient } from "../src/index.js";
import { http, HttpResponse } from "./mocks/handlers.js";
import { server } from "./mocks/server.js";

const CHECKOUT_BASE = "https://checkout-test.adyen.com";
const MANAGEMENT_BASE = "https://management-test.adyen.com";
const BCL_BASE = "https://balanceplatform-api-test.adyen.com";
const BTL_BASE = "https://balanceplatform-api-test.adyen.com";
const KYC_BASE = "https://kyc-test.adyen.com";
const CAPITAL_BASE = "https://capital-test.adyen.com";
const TERMINAL_BASE = "https://terminal-api-test.adyen.com";
const PAL_BASE = "https://pal-test.adyen.com";
const CA_BASE = "https://ca-test.adyen.com";

let client: AdyenClient;

beforeAll(() => {
  client = new AdyenClient({ apiKey: "test_key_123", maxRetries: 0 });
});

// ─── Constructor ─────────────────────────────────────────────────────────────

describe("AdyenClient constructor", () => {
  it("creates a client with default config", () => {
    const c = new AdyenClient({ apiKey: "k" });
    expect(c.config.environment).toBe("test");
    expect(c.config.timeout).toBe(30_000);
    expect(c.config.maxRetries).toBe(3);
    expect(c.config.checkoutApiVersion).toBe("72");
  });

  it("accepts custom config", () => {
    const c = new AdyenClient({
      apiKey: "k",
      environment: "live",
      merchantAccount: "MERCH",
      timeout: 60_000,
    });
    expect(c.config.environment).toBe("live");
    expect(c.config.merchantAccount).toBe("MERCH");
    expect(c.config.timeout).toBe(60_000);
  });

  it("throws on empty apiKey", () => {
    expect(() => new AdyenClient({ apiKey: "" })).toThrow("apiKey is required");
  });

  it("config is accessible", () => {
    const c = new AdyenClient({ apiKey: "k" });
    expect(c.config.apiKey).toBe("k");
  });
});

// ─── Telemetry ───────────────────────────────────────────────────────────────

describe("client.onTelemetry()", () => {
  it("attaches and fires telemetry events", async () => {
    server.use(http.post(`${CHECKOUT_BASE}/v72/sessions`, () => HttpResponse.json({ id: "S1" })));
    const events: string[] = [];
    const unsub = client.onTelemetry((e) => events.push(e.type));

    await client.checkout.sessions.create({
      amount: { currency: "EUR", value: 1000 },
      merchantAccount: "M",
      reference: "r",
      returnUrl: "https://example.com",
    });

    unsub();
    expect(events).toContain("request.start");
    expect(events).toContain("request.stop");
  });

  it("unsubscribes cleanly — no more events after unsub", async () => {
    server.use(http.post(`${CHECKOUT_BASE}/v72/sessions`, () => HttpResponse.json({ id: "S2" })));
    const events: string[] = [];
    const unsub = client.onTelemetry(() => events.push("event"));
    unsub();

    await client.checkout.sessions.create({
      amount: { currency: "EUR", value: 1000 },
      merchantAccount: "M",
      reference: "r",
      returnUrl: "https://example.com",
    });

    expect(events).toHaveLength(0);
  });
});

// ─── Checkout: Sessions ───────────────────────────────────────────────────────

describe("client.checkout.sessions", () => {
  it("create() POSTs to /v72/sessions", async () => {
    server.use(
      http.post(`${CHECKOUT_BASE}/v72/sessions`, () =>
        HttpResponse.json({ id: "CS_123", sessionData: "abc123" }),
      ),
    );
    const result = await client.checkout.sessions.create({
      amount: { currency: "EUR", value: 1000 },
      merchantAccount: "TestMerchant",
      reference: "order-001",
      returnUrl: "https://example.com/result",
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect((result.data as Record<string, unknown>).id).toBe("CS_123");
    }
  });

  it("get() GETs /v72/sessions/:id", async () => {
    server.use(
      http.get(`${CHECKOUT_BASE}/v72/sessions/CS_ABC`, () =>
        HttpResponse.json({ id: "CS_ABC", status: "completed" }),
      ),
    );
    const result = await client.checkout.sessions.get("CS_ABC");
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect((result.data as Record<string, unknown>).id).toBe("CS_ABC");
    }
  });

  it("get() appends sessionResult query param", async () => {
    server.use(
      http.get(`${CHECKOUT_BASE}/v72/sessions/CS_SR`, ({ request }) => {
        const url = new URL(request.url);
        expect(url.searchParams.get("sessionResult")).toBe("UyFxyz");
        return HttpResponse.json({ id: "CS_SR" });
      }),
    );
    const result = await client.checkout.sessions.get("CS_SR", "UyFxyz");
    expect(result.ok).toBe(true);
  });

  it("create() returns auth_error on 401", async () => {
    server.use(
      http.post(`${CHECKOUT_BASE}/v72/sessions`, () =>
        HttpResponse.json({ message: "Invalid API key" }, { status: 401 }),
      ),
    );
    const result = await client.checkout.sessions.create({
      amount: { currency: "EUR", value: 1000 },
      merchantAccount: "M",
      reference: "r",
      returnUrl: "https://example.com",
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.type).toBe("auth_error");
    }
  });
});

// ─── Checkout: Payments ───────────────────────────────────────────────────────

describe("client.checkout.payments", () => {
  it("listMethods() POSTs to /v72/paymentMethods", async () => {
    server.use(
      http.post(`${CHECKOUT_BASE}/v72/paymentMethods`, () =>
        HttpResponse.json({ paymentMethods: [] }),
      ),
    );
    const result = await client.checkout.payments.listMethods({ merchantAccount: "M" });
    expect(result.ok).toBe(true);
  });

  it("create() POSTs to /v72/payments with idempotency key", async () => {
    server.use(
      http.post(`${CHECKOUT_BASE}/v72/payments`, ({ request }) => {
        expect(request.headers.get("idempotency-key")).toBe("custom-idem-key");
        return HttpResponse.json({ resultCode: "Authorised", pspReference: "PSP_001" });
      }),
    );
    const result = await client.checkout.payments.create(
      {
        amount: { currency: "EUR", value: 1000 },
        merchantAccount: "M",
        reference: "order-002",
        returnUrl: "https://example.com",
        paymentMethod: { type: "scheme" },
      },
      "custom-idem-key",
    );

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect((result.data as unknown as Record<string, unknown>).resultCode).toBe("Authorised");
    }
  });

  it("submitDetails() POSTs to /v72/payments/details", async () => {
    server.use(
      http.post(`${CHECKOUT_BASE}/v72/payments/details`, () =>
        HttpResponse.json({ resultCode: "Authorised" }),
      ),
    );
    const result = await client.checkout.payments.submitDetails({
      details: { redirectResult: "abc" },
    });
    expect(result.ok).toBe(true);
  });

  it("getCardDetails() POSTs to /v72/cardDetails", async () => {
    server.use(
      http.post(`${CHECKOUT_BASE}/v72/cardDetails`, () => HttpResponse.json({ brands: ["visa"] })),
    );
    const result = await client.checkout.payments.getCardDetails({
      merchantAccount: "M",
      cardNumber: "411111",
    });
    expect(result.ok).toBe(true);
  });
});

// ─── Checkout: Modifications ─────────────────────────────────────────────────

describe("client.checkout.modifications", () => {
  it("capture() POSTs to /payments/:psp/captures", async () => {
    server.use(
      http.post(`${CHECKOUT_BASE}/v72/payments/PSP_1/captures`, () =>
        HttpResponse.json({ status: "received" }, { status: 201 }),
      ),
    );
    const result = await client.checkout.modifications.capture("PSP_1", {
      merchantAccount: "M",
      amount: { currency: "EUR", value: 1000 },
    });
    expect(result.ok).toBe(true);
  });

  it("cancel() POSTs to /payments/:psp/cancels", async () => {
    server.use(
      http.post(`${CHECKOUT_BASE}/v72/payments/PSP_2/cancels`, () =>
        HttpResponse.json({ status: "received" }, { status: 201 }),
      ),
    );
    const result = await client.checkout.modifications.cancel("PSP_2", { merchantAccount: "M" });
    expect(result.ok).toBe(true);
  });

  it("cancelByReference() POSTs to /cancels", async () => {
    server.use(
      http.post(`${CHECKOUT_BASE}/v72/cancels`, () =>
        HttpResponse.json({ status: "received" }, { status: 201 }),
      ),
    );
    const result = await client.checkout.modifications.cancelByReference({
      merchantAccount: "M",
      reference: "order-003",
    });
    expect(result.ok).toBe(true);
  });

  it("refund() POSTs to /payments/:psp/refunds", async () => {
    server.use(
      http.post(`${CHECKOUT_BASE}/v72/payments/PSP_3/refunds`, () =>
        HttpResponse.json({ status: "received" }, { status: 201 }),
      ),
    );
    const result = await client.checkout.modifications.refund("PSP_3", {
      merchantAccount: "M",
      amount: { currency: "EUR", value: 500 },
    });
    expect(result.ok).toBe(true);
  });

  it("reverse() POSTs to /payments/:psp/reversals", async () => {
    server.use(
      http.post(`${CHECKOUT_BASE}/v72/payments/PSP_4/reversals`, () =>
        HttpResponse.json({ status: "received" }, { status: 201 }),
      ),
    );
    const result = await client.checkout.modifications.reverse("PSP_4", { merchantAccount: "M" });
    expect(result.ok).toBe(true);
  });

  it("updateAmount() POSTs to /payments/:psp/amountUpdates", async () => {
    server.use(
      http.post(`${CHECKOUT_BASE}/v72/payments/PSP_5/amountUpdates`, () =>
        HttpResponse.json({ status: "received" }),
      ),
    );
    const result = await client.checkout.modifications.updateAmount("PSP_5", {
      merchantAccount: "M",
      amount: { currency: "EUR", value: 1100 },
    });
    expect(result.ok).toBe(true);
  });
});

// ─── Checkout: Payment Links ──────────────────────────────────────────────────

describe("client.checkout.paymentLinks", () => {
  it("create() POSTs to /paymentLinks", async () => {
    server.use(
      http.post(`${CHECKOUT_BASE}/v72/paymentLinks`, () =>
        HttpResponse.json({ id: "PL_1", url: "https://pay.adyen.com/pay/PL_1" }),
      ),
    );
    const result = await client.checkout.paymentLinks.create({
      amount: { currency: "EUR", value: 2500 },
      merchantAccount: "M",
      reference: "inv-001",
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect((result.data as Record<string, unknown>).id).toBe("PL_1");
    }
  });

  it("get() GETs /paymentLinks/:id", async () => {
    server.use(
      http.get(`${CHECKOUT_BASE}/v72/paymentLinks/PL_2`, () => HttpResponse.json({ id: "PL_2" })),
    );
    const result = await client.checkout.paymentLinks.get("PL_2");
    expect(result.ok).toBe(true);
  });

  it("update() PATCHes /paymentLinks/:id", async () => {
    server.use(
      http.patch(`${CHECKOUT_BASE}/v72/paymentLinks/PL_3`, () =>
        HttpResponse.json({ id: "PL_3", status: "expired" }),
      ),
    );
    const result = await client.checkout.paymentLinks.update("PL_3", { status: "expired" });
    expect(result.ok).toBe(true);
  });
});

// ─── Management ──────────────────────────────────────────────────────────────

describe("client.management.companies", () => {
  it("list() GETs /v3/companies", async () => {
    server.use(
      http.get(`${MANAGEMENT_BASE}/v3/companies`, () =>
        HttpResponse.json({ data: [], itemsTotal: 0 }),
      ),
    );
    const result = await client.management.companies.list({}, client.config);
    expect(result.ok).toBe(true);
  });

  it("get() GETs /v3/companies/:id", async () => {
    server.use(
      http.get(`${MANAGEMENT_BASE}/v3/companies/COMP_1`, () => HttpResponse.json({ id: "COMP_1" })),
    );
    const result = await client.management.companies.get("COMP_1", client.config);
    expect(result.ok).toBe(true);
  });
});

describe("client.management.merchants", () => {
  it("create() POSTs to /v3/merchants", async () => {
    server.use(
      http.post(`${MANAGEMENT_BASE}/v3/merchants`, () => HttpResponse.json({ id: "MERCH_NEW" })),
    );
    const result = await client.management.merchants.create(
      { legalEntityId: "LE_1", companyId: "COMP_1" },
      client.config,
    );
    expect(result.ok).toBe(true);
  });

  it("activate() POSTs to /v3/merchants/:id/activate", async () => {
    server.use(
      http.post(`${MANAGEMENT_BASE}/v3/merchants/MERCH_1/activate`, () =>
        HttpResponse.json({ status: "Active" }),
      ),
    );
    const result = await client.management.merchants.activate("MERCH_1", client.config);
    expect(result.ok).toBe(true);
  });
});

describe("client.management.payoutSettings", () => {
  it("add() POSTs to /merchants/:id/payoutSettings", async () => {
    server.use(
      http.post(`${MANAGEMENT_BASE}/v3/merchants/M/payoutSettings`, () =>
        HttpResponse.json({ id: "PS_1" }),
      ),
    );
    const result = await client.management.payoutSettings.add(
      "M",
      { transferInstrumentId: "TI_1", enabled: true },
      client.config,
    );
    expect(result.ok).toBe(true);
  });

  it("list() GETs /merchants/:id/payoutSettings", async () => {
    server.use(
      http.get(`${MANAGEMENT_BASE}/v3/merchants/M/payoutSettings`, () =>
        HttpResponse.json({ data: [] }),
      ),
    );
    const result = await client.management.payoutSettings.list("M", client.config);
    expect(result.ok).toBe(true);
  });

  it("delete() DELETEs /merchants/:id/payoutSettings/:sid", async () => {
    server.use(
      http.delete(
        `${MANAGEMENT_BASE}/v3/merchants/M/payoutSettings/PS_1`,
        () => new HttpResponse(null, { status: 204 }),
      ),
    );
    const result = await client.management.payoutSettings.delete("M", "PS_1", client.config);
    expect(result.ok).toBe(true);
  });
});

// ─── Balance Platform ─────────────────────────────────────────────────────────

describe("client.balancePlatform", () => {
  it("createAccountHolder() POSTs to /bcl/v2/accountHolders", async () => {
    server.use(
      http.post(`${BCL_BASE}/bcl/v2/accountHolders`, () =>
        HttpResponse.json({ id: "AH_1", status: "Active" }),
      ),
    );
    const result = await client.balancePlatform.createAccountHolder(
      { legalEntityId: "LE_1" },
      client.config,
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect((result.data as unknown as Record<string, unknown>).id).toBe("AH_1");
    }
  });

  it("createBalanceAccount() POSTs to /bcl/v2/balanceAccounts", async () => {
    server.use(
      http.post(`${BCL_BASE}/bcl/v2/balanceAccounts`, () => HttpResponse.json({ id: "BA_1" })),
    );
    const result = await client.balancePlatform.createBalanceAccount(
      { accountHolderId: "AH_1" },
      client.config,
    );
    expect(result.ok).toBe(true);
  });

  it("createSweep() POSTs to /bcl/v2/balanceAccounts/:id/sweeps", async () => {
    server.use(
      http.post(`${BCL_BASE}/bcl/v2/balanceAccounts/BA_1/sweeps`, () =>
        HttpResponse.json({ id: "SWP_1" }),
      ),
    );
    const result = await client.balancePlatform.createSweep(
      "BA_1",
      { counterparty: { balanceAccountId: "BA_2" }, currency: "EUR", schedule: { type: "daily" } },
      client.config,
    );
    expect(result.ok).toBe(true);
  });

  it("createPaymentInstrument() POSTs to /bcl/v2/paymentInstruments", async () => {
    server.use(
      http.post(`${BCL_BASE}/bcl/v2/paymentInstruments`, () =>
        HttpResponse.json({ id: "PI_1", type: "card" }),
      ),
    );
    const result = await client.balancePlatform.createPaymentInstrument(
      { balanceAccountId: "BA_1", issuingCountryCode: "NL", type: "card" },
      client.config,
    );
    expect(result.ok).toBe(true);
  });

  it("createTransactionRule() / deleteTransactionRule()", async () => {
    server.use(
      http.post(`${BCL_BASE}/bcl/v2/transactionRules`, () => HttpResponse.json({ id: "TR_1" })),
      http.delete(`${BCL_BASE}/bcl/v2/transactionRules/TR_1`, () => HttpResponse.json({})),
    );
    const createResult = await client.balancePlatform.createTransactionRule(
      {
        type: "velocity",
        reference: "rule-1",
        description: "Test rule",
        entityKey: { entityReference: "BA_1", entityType: "balanceAccount" },
        interval: { type: "daily" },
        outcomeType: "hardBlock",
      },
      client.config,
    );
    expect(createResult.ok).toBe(true);

    const deleteResult = await client.balancePlatform.deleteTransactionRule("TR_1", client.config);
    expect(deleteResult.ok).toBe(true);
  });
});

// ─── Transfers ────────────────────────────────────────────────────────────────

describe("client.transfers", () => {
  it("create() POSTs to /btl/v4/transfers", async () => {
    server.use(
      http.post(`${BTL_BASE}/btl/v4/transfers`, () =>
        HttpResponse.json({ id: "TRF_1", status: "Authorised" }),
      ),
    );
    const result = await client.transfers.create(
      {
        amount: { currency: "EUR", value: 5000 },
        category: "internal",
        counterparty: { balanceAccountId: "BA_2" },
      },
      client.config,
    );
    expect(result.ok).toBe(true);
  });

  it("list() GETs /btl/v4/transfers", async () => {
    server.use(
      http.get(`${BTL_BASE}/btl/v4/transfers`, () => HttpResponse.json({ data: [], total: 0 })),
    );
    const result = await client.transfers.list({}, client.config);
    expect(result.ok).toBe(true);
  });

  it("returnTransfer() POSTs to /btl/v4/transfers/:id/returns", async () => {
    server.use(
      http.post(`${BTL_BASE}/btl/v4/transfers/TRF_1/returns`, () =>
        HttpResponse.json({ id: "RET_1" }),
      ),
    );
    const result = await client.transfers.returnTransfer(
      "TRF_1",
      { amount: { currency: "EUR", value: 5000 } },
      client.config,
    );
    expect(result.ok).toBe(true);
  });
});

// ─── Capital ─────────────────────────────────────────────────────────────────

describe("client.capital", () => {
  it("listDynamicOffers() GETs /v1/dynamicOffers", async () => {
    server.use(
      http.get(`${CAPITAL_BASE}/v1/dynamicOffers`, () => HttpResponse.json({ dynamicOffers: [] })),
    );
    const result = await client.capital.listDynamicOffers(client.config);
    expect(result.ok).toBe(true);
  });

  it("requestGrant() POSTs to /v1/grants", async () => {
    server.use(
      http.post(`${CAPITAL_BASE}/v1/grants`, () =>
        HttpResponse.json({ id: "GRANT_1", status: "Pending" }),
      ),
    );
    const result = await client.capital.requestGrant(
      { accountHolderId: "AH_1", grantOfferReference: "OFFER_1" },
      client.config,
    );
    expect(result.ok).toBe(true);
  });
});

// ─── Legal Entity ─────────────────────────────────────────────────────────────

describe("client.legalEntity", () => {
  it("create() POSTs to /lem/v4/legalEntities", async () => {
    server.use(
      http.post(`${KYC_BASE}/lem/v4/legalEntities`, () =>
        HttpResponse.json({ id: "LE_1", type: "individual" }),
      ),
    );
    const result = await client.legalEntity.create({ type: "individual" }, client.config);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect((result.data as unknown as Record<string, unknown>).id).toBe("LE_1");
    }
  });

  it("get() GETs /lem/v4/legalEntities/:id", async () => {
    server.use(
      http.get(`${KYC_BASE}/lem/v4/legalEntities/LE_1`, () => HttpResponse.json({ id: "LE_1" })),
    );
    const result = await client.legalEntity.get("LE_1", client.config);
    expect(result.ok).toBe(true);
  });

  it("uploadDocument() POSTs to /lem/v4/documents", async () => {
    server.use(http.post(`${KYC_BASE}/lem/v4/documents`, () => HttpResponse.json({ id: "DOC_1" })));
    const result = await client.legalEntity.uploadDocument(
      { type: "PASSPORT", owner: { id: "LE_1", type: "legalEntity" } },
      client.config,
    );
    expect(result.ok).toBe(true);
  });
});

// ─── Raise Disputes ───────────────────────────────────────────────────────────

describe("client.raiseDisputes", () => {
  it("list() GETs /btl/v4/disputes", async () => {
    server.use(http.get(`${BTL_BASE}/btl/v4/disputes`, () => HttpResponse.json({ data: [] })));
    const result = await client.raiseDisputes.list({}, client.config);
    expect(result.ok).toBe(true);
  });

  it("raise() POSTs to /btl/v4/disputes", async () => {
    server.use(http.post(`${BTL_BASE}/btl/v4/disputes`, () => HttpResponse.json({ id: "DISP_1" })));
    const result = await client.raiseDisputes.raise(
      { transactionId: "TXN_1", reason: "itemNotReceived" },
      client.config,
    );
    expect(result.ok).toBe(true);
  });

  it("addAttachment() POSTs to /btl/v4/disputes/:id/attachments", async () => {
    server.use(
      http.post(`${BTL_BASE}/btl/v4/disputes/DISP_1/attachments`, () =>
        HttpResponse.json({ id: "ATT_1" }),
      ),
    );
    const result = await client.raiseDisputes.addAttachment(
      "DISP_1",
      { content: "base64", contentType: "image/png" },
      client.config,
    );
    expect(result.ok).toBe(true);
  });

  it("deleteAttachment() DELETEs /btl/v4/disputes/:id/attachments/:att", async () => {
    server.use(
      http.delete(
        `${BTL_BASE}/btl/v4/disputes/DISP_1/attachments/ATT_1`,
        () => new HttpResponse(null, { status: 204 }),
      ),
    );
    const result = await client.raiseDisputes.deleteAttachment("DISP_1", "ATT_1", client.config);
    expect(result.ok).toBe(true);
  });
});

// ─── Terminal / Cloud Device ──────────────────────────────────────────────────

describe("client.cloudDevice", () => {
  it("sendMessage() POSTs to terminal cloud /message endpoint", async () => {
    server.use(
      http.post(`${TERMINAL_BASE}/v1/message`, () => HttpResponse.json({ SaleToPOIResponse: {} })),
    );
    const result = await client.cloudDevice.sendMessage({
      SaleToPOIRequest: {
        MessageHeader: {
          MessageClass: "Service",
          MessageCategory: "Payment",
          MessageType: "Request",
        },
      },
    });
    expect(result.ok).toBe(true);
  });

  it("getTerminals() GETs terminal cloud terminals endpoint", async () => {
    server.use(
      http.get(`${TERMINAL_BASE}/v1/terminals`, () => HttpResponse.json({ terminals: ["TERM_1"] })),
    );
    const result = await client.cloudDevice.getTerminals({});
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data).toBeDefined();
    }
  });
});

// ─── BinLookup ────────────────────────────────────────────────────────────────

describe("client.binLookup", () => {
  it("get3dsAvailability() POSTs to BinLookup endpoint", async () => {
    server.use(
      http.post(`${PAL_BASE}/pal/servlet/BinLookup/v54/get3dsAvailability`, () =>
        HttpResponse.json({ threeDS2CardRanges: [] }),
      ),
    );
    const result = await client.binLookup.get3dsAvailability({
      merchantAccount: "M",
      cardNumber: "411111",
    });
    expect(result.ok).toBe(true);
  });
});

// ─── Disputes (merchant-side) ─────────────────────────────────────────────────

describe("client.disputes", () => {
  it("accept() POSTs to DisputeService endpoint", async () => {
    server.use(
      http.post(`${CA_BASE}/ca/services/DisputeService/v30/acceptDispute`, () =>
        HttpResponse.json({ disputeServiceResult: { success: true } }),
      ),
    );
    const result = await client.disputes.accept({
      disputePspReference: "DISP_1",
      merchantAccountCode: "M",
    });
    expect(result.ok).toBe(true);
  });
});

// ─── Classic Payments ─────────────────────────────────────────────────────────

describe("client.classicPayments", () => {
  it("authorise() POSTs to /pal/servlet/Payment/v68/authorise", async () => {
    server.use(
      http.post(`${PAL_BASE}/pal/servlet/Payment/v68/authorise`, () =>
        HttpResponse.json({ pspReference: "PSP_CLASSIC", resultCode: "Authorised" }),
      ),
    );
    const result = await client.classicPayments.authorise(
      {
        merchantAccount: "M",
        amount: { currency: "EUR", value: 1000 },
        reference: "ref-1",
        returnUrl: "https://example.com",
        paymentMethod: { type: "scheme" },
      },
      client.config,
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect((result.data as unknown as Record<string, unknown>).resultCode).toBe("Authorised");
    }
  });

  it("capture() POSTs to /pal/servlet/Payment/v68/capture", async () => {
    server.use(
      http.post(`${PAL_BASE}/pal/servlet/Payment/v68/capture`, () =>
        HttpResponse.json({ pspReference: "CAP_PSP", response: "[capture-received]" }),
      ),
    );
    const result = await client.classicPayments.capture(
      { merchantAccount: "M", originalReference: "PSP_1" },
      client.config,
    );
    expect(result.ok).toBe(true);
  });
});
