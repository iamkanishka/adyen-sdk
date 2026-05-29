import {
  sessions,
  payments,
  modifications,
  paymentLinks,
  recurring,
  orders,
  donations,
  utility,
} from "./checkout/index.js";
import {
  binLookup,
  disputes,
  recurringApi,
  payout,
  terminal,
  cloudDevice,
  softpos,
  paymentsApp,
  posMobile,
  postfm,
  classicPayments,
  classicAccount,
  classicFund,
  classicHop,
  classicNotificationConfig,
} from "./classic/index.js";
import { addTelemetryHandler, type TelemetryHandler } from "./http.js";
import {
  companies,
  merchants,
  stores,
  users,
  apiCredentials,
  payoutSettings,
  webhooksManagement,
  paymentMethods,
  terminals,
  terminalOrdersCompany,
  terminalOrdersMerchant,
  terminalSettings,
  androidFiles,
  splitConfigurations,
  balanceControl,
} from "./management/index.js";
import {
  foreignExchange,
  legalEntity,
  balancePlatform,
  sessionAuth,
  transfers,
  raiseDisputes,
  capital,
  openBanking,
} from "./platforms/index.js";
import { buildConfig, type AdyenConfig, type AdyenConfigInput } from "./types.js";

export { AdyenError } from "./types.js";
export type { AdyenConfig, AdyenConfigInput, Result, Amount, Environment } from "./types.js";
export { addTelemetryHandler } from "./http.js";
export type { TelemetryEvent, TelemetryHandler } from "./http.js";
export * from "./adyen-api-types.js";

// Re-export all sub-modules for named access
export * from "./checkout/index.js";
export * from "./management/index.js";
export * from "./platforms/index.js";
export * from "./classic/index.js";
// Selective webhook re-exports (NotificationItem/WebhookPayload/WebhookEventCode come from adyen-api-types)
export {
  computeHmac,
  validateHmac,
  parseWebhookBody,
  createWebhookMiddleware,
  type EventHandler,
} from "./webhooks/index.js";

/**
 * AdyenClient — production-grade Adyen Payments Platform client.
 *
 * All API calls return `Promise<Result<T>>` — a discriminated union of
 * `{ ok: true; data: T }` or `{ ok: false; error: AdyenError }`.
 *
 * @example
 * ```ts
 * const client = new AdyenClient({ apiKey: "test_..." });
 *
 * const result = await client.checkout.sessions.create({
 *   amount: { currency: "EUR", value: 1000 },
 *   merchantAccount: "YourMerchantECOM",
 *   reference: "order-1234",
 *   returnUrl: "https://yourapp.com/result",
 * });
 *
 * if (result.ok) {
 *   console.log(result.data.id);
 * } else {
 *   console.error(result.error.message);
 * }
 * ```
 */
export class AdyenClient {
  readonly #config: AdyenConfig;

  constructor(input: AdyenConfigInput) {
    this.#config = buildConfig(input);
  }

  /** Current resolved configuration. */
  get config(): Readonly<AdyenConfig> {
    return this.#config;
  }

  /** Attach a telemetry handler. Returns an unsubscribe function. */
  onTelemetry(handler: TelemetryHandler): () => void {
    return addTelemetryHandler(handler);
  }

  // ─── Checkout ─────────────────────────────────────────────────────────────

  readonly checkout = {
    sessions: {
      create: (params: Parameters<typeof sessions.create>[0]): ReturnType<typeof sessions.create> =>
        sessions.create(params, this.#config),
      get: (sessionId: string, sessionResult?: string): ReturnType<typeof sessions.get> =>
        sessions.get(sessionId, sessionResult, this.#config),
    },
    payments: {
      listMethods: (
        params: Parameters<typeof payments.listMethods>[0],
      ): ReturnType<typeof payments.listMethods> => payments.listMethods(params, this.#config),
      create: (
        params: Parameters<typeof payments.create>[0],
        idempotencyKey?: string,
      ): ReturnType<typeof payments.create> =>
        payments.create(params, this.#config, idempotencyKey),
      submitDetails: (
        params: Parameters<typeof payments.submitDetails>[0],
      ): ReturnType<typeof payments.submitDetails> =>
        payments.submitDetails(params, this.#config),
      getCardDetails: (
        params: Parameters<typeof payments.getCardDetails>[0],
      ): ReturnType<typeof payments.getCardDetails> =>
        payments.getCardDetails(params, this.#config),
    },
    modifications: {
      capture: (
        pspRef: string,
        params: Parameters<typeof modifications.capture>[1],
        idempotencyKey?: string,
      ): ReturnType<typeof modifications.capture> =>
        modifications.capture(pspRef, params, this.#config, idempotencyKey),
      cancel: (
        pspRef: string,
        params: Parameters<typeof modifications.cancel>[1],
        idempotencyKey?: string,
      ): ReturnType<typeof modifications.cancel> =>
        modifications.cancel(pspRef, params, this.#config, idempotencyKey),
      cancelByReference: (
        params: Parameters<typeof modifications.cancelByReference>[0],
        idempotencyKey?: string,
      ): ReturnType<typeof modifications.cancelByReference> =>
        modifications.cancelByReference(params, this.#config, idempotencyKey),
      refund: (
        pspRef: string,
        params: Parameters<typeof modifications.refund>[1],
        idempotencyKey?: string,
      ): ReturnType<typeof modifications.refund> =>
        modifications.refund(pspRef, params, this.#config, idempotencyKey),
      reverse: (
        pspRef: string,
        params: Parameters<typeof modifications.reverse>[1],
        idempotencyKey?: string,
      ): ReturnType<typeof modifications.reverse> =>
        modifications.reverse(pspRef, params, this.#config, idempotencyKey),
      updateAmount: (
        pspRef: string,
        params: Parameters<typeof modifications.updateAmount>[1],
        idempotencyKey?: string,
      ): ReturnType<typeof modifications.updateAmount> =>
        modifications.updateAmount(pspRef, params, this.#config, idempotencyKey),
    },
    paymentLinks: {
      create: (
        params: Parameters<typeof paymentLinks.create>[0],
      ): ReturnType<typeof paymentLinks.create> => paymentLinks.create(params, this.#config),
      get: (linkId: string): ReturnType<typeof paymentLinks.get> =>
        paymentLinks.get(linkId, this.#config),
      update: (
        linkId: string,
        params: Parameters<typeof paymentLinks.update>[1],
      ): ReturnType<typeof paymentLinks.update> =>
        paymentLinks.update(linkId, params, this.#config),
    },
    recurring: {
      forward: (
        params: Parameters<typeof recurring.forward>[0],
      ): ReturnType<typeof recurring.forward> => recurring.forward(params, this.#config),
      listTokens: (
        query: Parameters<typeof recurring.listTokens>[0],
      ): ReturnType<typeof recurring.listTokens> => recurring.listTokens(query, this.#config),
      createToken: (
        params: Parameters<typeof recurring.createToken>[0],
      ): ReturnType<typeof recurring.createToken> => recurring.createToken(params, this.#config),
      deleteToken: (id: string): ReturnType<typeof recurring.deleteToken> =>
        recurring.deleteToken(id, this.#config),
    },
    orders: {
      getBalance: (
        params: Parameters<typeof orders.getBalance>[0],
      ): ReturnType<typeof orders.getBalance> => orders.getBalance(params, this.#config),
      create: (
        params: Parameters<typeof orders.create>[0],
      ): ReturnType<typeof orders.create> => orders.create(params, this.#config),
      cancel: (
        params: Parameters<typeof orders.cancel>[0],
      ): ReturnType<typeof orders.cancel> => orders.cancel(params, this.#config),
    },
    donations: {
      listCampaigns: (
        params: Parameters<typeof donations.listCampaigns>[0],
      ): ReturnType<typeof donations.listCampaigns> =>
        donations.listCampaigns(params, this.#config),
      create: (
        params: Parameters<typeof donations.create>[0],
      ): ReturnType<typeof donations.create> => donations.create(params, this.#config),
    },
    utility: {
      createOriginKeys: (
        params: Parameters<typeof utility.createOriginKeys>[0],
      ): ReturnType<typeof utility.createOriginKeys> =>
        utility.createOriginKeys(params, this.#config),
      getApplePaySession: (
        params: Parameters<typeof utility.getApplePaySession>[0],
      ): ReturnType<typeof utility.getApplePaySession> =>
        utility.getApplePaySession(params, this.#config),
      updatePayPalOrder: (
        params: Parameters<typeof utility.updatePayPalOrder>[0],
      ): ReturnType<typeof utility.updatePayPalOrder> =>
        utility.updatePayPalOrder(params, this.#config),
      validateShopperId: (
        params: Parameters<typeof utility.validateShopperId>[0],
      ): ReturnType<typeof utility.validateShopperId> =>
        utility.validateShopperId(params, this.#config),
    },
  };

  // ─── BinLookup / Disputes / Recurring / Payout ───────────────────────────

  readonly binLookup = {
    get3dsAvailability: (
      p: Parameters<typeof binLookup.get3dsAvailability>[0],
    ): ReturnType<typeof binLookup.get3dsAvailability> =>
      binLookup.get3dsAvailability(p, this.#config),
    getCostEstimate: (
      p: Parameters<typeof binLookup.getCostEstimate>[0],
    ): ReturnType<typeof binLookup.getCostEstimate> =>
      binLookup.getCostEstimate(p, this.#config),
  };

  readonly disputes = {
    accept: (
      p: Parameters<typeof disputes.accept>[0],
    ): ReturnType<typeof disputes.accept> => disputes.accept(p, this.#config),
    defend: (
      p: Parameters<typeof disputes.defend>[0],
    ): ReturnType<typeof disputes.defend> => disputes.defend(p, this.#config),
    deleteDefenseDocument: (
      p: Parameters<typeof disputes.deleteDefenseDocument>[0],
    ): ReturnType<typeof disputes.deleteDefenseDocument> =>
      disputes.deleteDefenseDocument(p, this.#config),
    getApplicableDefenseReasons: (
      p: Parameters<typeof disputes.getApplicableDefenseReasons>[0],
    ): ReturnType<typeof disputes.getApplicableDefenseReasons> =>
      disputes.getApplicableDefenseReasons(p, this.#config),
    supplyDefenseDocument: (
      p: Parameters<typeof disputes.supplyDefenseDocument>[0],
    ): ReturnType<typeof disputes.supplyDefenseDocument> =>
      disputes.supplyDefenseDocument(p, this.#config),
  };

  readonly recurringApi = {
    createPermit: (
      p: Parameters<typeof recurringApi.createPermit>[0],
    ): ReturnType<typeof recurringApi.createPermit> => recurringApi.createPermit(p, this.#config),
    disable: (
      p: Parameters<typeof recurringApi.disable>[0],
    ): ReturnType<typeof recurringApi.disable> => recurringApi.disable(p, this.#config),
    disablePermit: (
      p: Parameters<typeof recurringApi.disablePermit>[0],
    ): ReturnType<typeof recurringApi.disablePermit> =>
      recurringApi.disablePermit(p, this.#config),
    listDetails: (
      p: Parameters<typeof recurringApi.listDetails>[0],
    ): ReturnType<typeof recurringApi.listDetails> => recurringApi.listDetails(p, this.#config),
    notifyShopper: (
      p: Parameters<typeof recurringApi.notifyShopper>[0],
    ): ReturnType<typeof recurringApi.notifyShopper> =>
      recurringApi.notifyShopper(p, this.#config),
    scheduleAccountUpdater: (
      p: Parameters<typeof recurringApi.scheduleAccountUpdater>[0],
    ): ReturnType<typeof recurringApi.scheduleAccountUpdater> =>
      recurringApi.scheduleAccountUpdater(p, this.#config),
  };

  readonly payout = {
    storeDetailAndSubmit: (
      p: Parameters<typeof payout.storeDetailAndSubmit>[0],
    ): ReturnType<typeof payout.storeDetailAndSubmit> =>
      payout.storeDetailAndSubmit(p, this.#config),
    storeDetail: (
      p: Parameters<typeof payout.storeDetail>[0],
    ): ReturnType<typeof payout.storeDetail> => payout.storeDetail(p, this.#config),
    submit: (
      p: Parameters<typeof payout.submit>[0],
    ): ReturnType<typeof payout.submit> => payout.submit(p, this.#config),
    confirm: (
      p: Parameters<typeof payout.confirm>[0],
    ): ReturnType<typeof payout.confirm> => payout.confirm(p, this.#config),
    decline: (
      p: Parameters<typeof payout.decline>[0],
    ): ReturnType<typeof payout.decline> => payout.decline(p, this.#config),
    instantPayout: (
      p: Parameters<typeof payout.instantPayout>[0],
    ): ReturnType<typeof payout.instantPayout> => payout.instantPayout(p, this.#config),
  };

  // ─── Terminal ─────────────────────────────────────────────────────────────

  readonly terminal = {
    login: (p: Parameters<typeof terminal.login>[0]): ReturnType<typeof terminal.login> =>
      terminal.login(p, this.#config),
    logout: (p: Parameters<typeof terminal.logout>[0]): ReturnType<typeof terminal.logout> =>
      terminal.logout(p, this.#config),
    enableService: (p: Parameters<typeof terminal.enableService>[0]): ReturnType<typeof terminal.enableService> =>
      terminal.enableService(p, this.#config),
    admin: (p: Parameters<typeof terminal.admin>[0]): ReturnType<typeof terminal.admin> =>
      terminal.admin(p, this.#config),
    payment: (p: Parameters<typeof terminal.payment>[0]): ReturnType<typeof terminal.payment> =>
      terminal.payment(p, this.#config),
    cardAcquisition: (p: Parameters<typeof terminal.cardAcquisition>[0]): ReturnType<typeof terminal.cardAcquisition> =>
      terminal.cardAcquisition(p, this.#config),
    storedValue: (p: Parameters<typeof terminal.storedValue>[0]): ReturnType<typeof terminal.storedValue> =>
      terminal.storedValue(p, this.#config),
    reversal: (p: Parameters<typeof terminal.reversal>[0]): ReturnType<typeof terminal.reversal> =>
      terminal.reversal(p, this.#config),
    reconciliation: (p: Parameters<typeof terminal.reconciliation>[0]): ReturnType<typeof terminal.reconciliation> =>
      terminal.reconciliation(p, this.#config),
    getTotals: (p: Parameters<typeof terminal.getTotals>[0]): ReturnType<typeof terminal.getTotals> =>
      terminal.getTotals(p, this.#config),
    balanceInquiry: (p: Parameters<typeof terminal.balanceInquiry>[0]): ReturnType<typeof terminal.balanceInquiry> =>
      terminal.balanceInquiry(p, this.#config),
    transactionStatus: (p: Parameters<typeof terminal.transactionStatus>[0]): ReturnType<typeof terminal.transactionStatus> =>
      terminal.transactionStatus(p, this.#config),
    abort: (p: Parameters<typeof terminal.abort>[0]): ReturnType<typeof terminal.abort> =>
      terminal.abort(p, this.#config),
    diagnosis: (p: Parameters<typeof terminal.diagnosis>[0]): ReturnType<typeof terminal.diagnosis> =>
      terminal.diagnosis(p, this.#config),
    display: (p: Parameters<typeof terminal.display>[0]): ReturnType<typeof terminal.display> =>
      terminal.display(p, this.#config),
    input: (p: Parameters<typeof terminal.input>[0]): ReturnType<typeof terminal.input> =>
      terminal.input(p, this.#config),
    print: (p: Parameters<typeof terminal.print>[0]): ReturnType<typeof terminal.print> =>
      terminal.print(p, this.#config),
    cardReaderApdu: (p: Parameters<typeof terminal.cardReaderApdu>[0]): ReturnType<typeof terminal.cardReaderApdu> =>
      terminal.cardReaderApdu(p, this.#config),
  };

  readonly cloudDevice = {
    sendMessage: (
      params: Parameters<typeof cloudDevice.sendMessage>[0],
    ): ReturnType<typeof cloudDevice.sendMessage> => cloudDevice.sendMessage(params, this.#config),
    getTerminals: (
      query: Parameters<typeof cloudDevice.getTerminals>[0],
    ): ReturnType<typeof cloudDevice.getTerminals> =>
      cloudDevice.getTerminals(query, this.#config),
  };

  readonly softpos = {
    createSession: (
      p: Parameters<typeof softpos.createSession>[0],
    ): ReturnType<typeof softpos.createSession> => softpos.createSession(p, this.#config),
  };

  readonly paymentsApp = {
    createBoardingTokenMerchant: (
      merchantId: string,
      p: Parameters<typeof paymentsApp.createBoardingTokenMerchant>[1],
    ): ReturnType<typeof paymentsApp.createBoardingTokenMerchant> =>
      paymentsApp.createBoardingTokenMerchant(merchantId, p, this.#config),
    createBoardingTokenStore: (
      merchantId: string,
      storeId: string,
      p: Parameters<typeof paymentsApp.createBoardingTokenStore>[2],
    ): ReturnType<typeof paymentsApp.createBoardingTokenStore> =>
      paymentsApp.createBoardingTokenStore(merchantId, storeId, p, this.#config),
    listMerchant: (
      merchantId: string,
    ): ReturnType<typeof paymentsApp.listMerchant> =>
      paymentsApp.listMerchant(merchantId, this.#config),
    listStore: (
      merchantId: string,
      storeId: string,
    ): ReturnType<typeof paymentsApp.listStore> =>
      paymentsApp.listStore(merchantId, storeId, this.#config),
    revoke: (
      merchantId: string,
      installationId: string,
    ): ReturnType<typeof paymentsApp.revoke> =>
      paymentsApp.revoke(merchantId, installationId, this.#config),
  };

  readonly posMobile = {
    createSession: (
      p: Parameters<typeof posMobile.createSession>[0],
    ): ReturnType<typeof posMobile.createSession> => posMobile.createSession(p, this.#config),
  };

  readonly postfm = {
    assign: (
      p: Parameters<typeof postfm.assign>[0],
    ): ReturnType<typeof postfm.assign> => postfm.assign(p, this.#config),
    findTerminal: (
      p: Parameters<typeof postfm.findTerminal>[0],
    ): ReturnType<typeof postfm.findTerminal> => postfm.findTerminal(p, this.#config),
    getStores: (
      p: Parameters<typeof postfm.getStores>[0],
    ): ReturnType<typeof postfm.getStores> => postfm.getStores(p, this.#config),
    getTerminal: (
      p: Parameters<typeof postfm.getTerminal>[0],
    ): ReturnType<typeof postfm.getTerminal> => postfm.getTerminal(p, this.#config),
    listTerminals: (
      p: Parameters<typeof postfm.listTerminals>[0],
    ): ReturnType<typeof postfm.listTerminals> => postfm.listTerminals(p, this.#config),
  };

  // ─── Management ───────────────────────────────────────────────────────────

  readonly management = {
    companies,
    merchants,
    stores,
    users,
    apiCredentials,
    payoutSettings,
    webhooks: webhooksManagement,
    paymentMethods,
    terminals,
    terminalOrdersCompany: (companyId: string): ReturnType<typeof terminalOrdersCompany> =>
      terminalOrdersCompany(companyId, this.#config),
    terminalOrdersMerchant: (merchantId: string): ReturnType<typeof terminalOrdersMerchant> =>
      terminalOrdersMerchant(merchantId, this.#config),
    terminalSettings,
    androidFiles,
    splitConfigurations,
    balanceControl,
  };

  // ─── Platforms ────────────────────────────────────────────────────────────

  readonly foreignExchange = {
    calculate: (
      p: Parameters<typeof foreignExchange.calculate>[0],
    ): ReturnType<typeof foreignExchange.calculate> => foreignExchange.calculate(p, this.#config),
  };

  readonly legalEntity = legalEntity;
  readonly balancePlatform = balancePlatform;

  readonly sessionAuth = {
    createSession: (
      p: Parameters<typeof sessionAuth.createSession>[0],
    ): ReturnType<typeof sessionAuth.createSession> =>
      sessionAuth.createSession(p, this.#config),
  };

  readonly transfers = transfers;
  readonly raiseDisputes = raiseDisputes;
  readonly capital = capital;
  readonly openBanking = openBanking;

  // ─── Classic Payments ─────────────────────────────────────────────────────

  readonly classicPayments = classicPayments;
  readonly classicAccount = classicAccount;
  readonly classicFund = classicFund;
  readonly classicHop = classicHop;
  readonly classicNotificationConfig = classicNotificationConfig;
}
