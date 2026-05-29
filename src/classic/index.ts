import type {
  CreatePaymentRequest,
  ModificationRequest,
  Amount,
  ThreeDS2AvailabilityRequest,
  ThreeDS2AvailabilityResponse,
  CostEstimateRequest,
  CostEstimateResponse,
  AcceptDisputeRequest,
  AcceptDisputeResponse,
  DefendDisputeRequest,
  DeleteDisputeDocumentRequest,
  GetApplicableDefenseReasonsRequest,
  GetApplicableDefenseReasonsResponse,
  SupplyDefenseDocumentRequest,
  DisputeServiceResponse,
  CreatePermitRequest,
  CreatePermitResponse,
  DisableRecurringRequest,
  DisableRecurringResponse,
  RecurringDetailsRequest,
  ListRecurringDetailsResponse,
  NotifyShopperRequest,
  NotifyShopperResponse,
  ScheduleAccountUpdaterRequest,
  ScheduleAccountUpdaterResponse,
  StoreAndSubmitPayoutRequest,
  StorePayoutDetailRequest,
  StorePayoutDetailResponse,
  SubmitPayoutRequest,
  PayoutResponse,
  ReviewPayoutRequest,
  ReviewPayoutResponse,
  InstantPayoutRequest,
  NexoSaleToPOIRequest,
  NexoSaleToPOIResponse,
} from "../adyen-api-types.js";
import { get, post } from "../http.js";
import { urls, type AdyenConfig, type Result } from "../types.js";

// ─── BinLookup ───────────────────────────────────────────────────────────────

export const binLookup = {
  get3dsAvailability(
    params: ThreeDS2AvailabilityRequest,
    config: AdyenConfig,
  ): Promise<Result<ThreeDS2AvailabilityResponse>> {
    return post(`${urls.binLookup(config)}/get3dsAvailability`, params, { config });
  },
  getCostEstimate(
    params: CostEstimateRequest,
    config: AdyenConfig,
  ): Promise<Result<CostEstimateResponse>> {
    return post(`${urls.binLookup(config)}/getCostEstimate`, params, { config });
  },
};

// ─── Disputes (merchant-side) ────────────────────────────────────────────────

export const disputes = {
  accept(
    params: AcceptDisputeRequest,
    config: AdyenConfig,
  ): Promise<Result<AcceptDisputeResponse>> {
    return post(`${urls.disputes(config)}/acceptDispute`, params, { config });
  },
  defend(
    params: DefendDisputeRequest,
    config: AdyenConfig,
  ): Promise<Result<DisputeServiceResponse>> {
    return post(`${urls.disputes(config)}/defendDispute`, params, { config });
  },
  deleteDefenseDocument(
    params: DeleteDisputeDocumentRequest,
    config: AdyenConfig,
  ): Promise<Result<DisputeServiceResponse>> {
    return post(`${urls.disputes(config)}/deleteDisputeDefenseDocument`, params, { config });
  },
  getApplicableDefenseReasons(
    params: GetApplicableDefenseReasonsRequest,
    config: AdyenConfig,
  ): Promise<Result<GetApplicableDefenseReasonsResponse>> {
    return post(`${urls.disputes(config)}/retrieveApplicableDefenseReasons`, params, { config });
  },
  supplyDefenseDocument(
    params: SupplyDefenseDocumentRequest,
    config: AdyenConfig,
  ): Promise<Result<DisputeServiceResponse>> {
    return post(`${urls.disputes(config)}/supplyDefenseDocument`, params, { config });
  },
};

// ─── Recurring (classic) ──────────────────────────────────────────────────────

export const recurringApi = {
  createPermit(
    params: CreatePermitRequest,
    config: AdyenConfig,
  ): Promise<Result<CreatePermitResponse>> {
    return post(`${urls.recurring(config)}/createPermit`, params, { config });
  },
  disable(
    params: DisableRecurringRequest,
    config: AdyenConfig,
  ): Promise<Result<DisableRecurringResponse>> {
    return post(`${urls.recurring(config)}/disable`, params, { config });
  },
  disablePermit(
    params: DisableRecurringRequest,
    config: AdyenConfig,
  ): Promise<Result<DisableRecurringResponse>> {
    return post(`${urls.recurring(config)}/disablePermit`, params, { config });
  },
  listDetails(
    params: RecurringDetailsRequest,
    config: AdyenConfig,
  ): Promise<Result<ListRecurringDetailsResponse>> {
    return post(`${urls.recurring(config)}/listRecurringDetails`, params, { config });
  },
  notifyShopper(
    params: NotifyShopperRequest,
    config: AdyenConfig,
  ): Promise<Result<NotifyShopperResponse>> {
    return post(`${urls.recurring(config)}/notifyShopper`, params, { config });
  },
  scheduleAccountUpdater(
    params: ScheduleAccountUpdaterRequest,
    config: AdyenConfig,
  ): Promise<Result<ScheduleAccountUpdaterResponse>> {
    return post(`${urls.recurring(config)}/scheduleAccountUpdater`, params, { config });
  },
};

// ─── Payout (deprecated) ─────────────────────────────────────────────────────

export const payout = {
  storeDetailAndSubmit(
    params: StoreAndSubmitPayoutRequest,
    config: AdyenConfig,
  ): Promise<Result<PayoutResponse>> {
    return post(`${urls.payout(config)}/storeDetailAndSubmitThirdParty`, params, { config });
  },
  storeDetail(
    params: StorePayoutDetailRequest,
    config: AdyenConfig,
  ): Promise<Result<StorePayoutDetailResponse>> {
    return post(`${urls.payout(config)}/storeDetail`, params, { config });
  },
  submit(params: SubmitPayoutRequest, config: AdyenConfig): Promise<Result<PayoutResponse>> {
    return post(`${urls.payout(config)}/submitThirdParty`, params, { config });
  },
  confirm(params: ReviewPayoutRequest, config: AdyenConfig): Promise<Result<ReviewPayoutResponse>> {
    return post(`${urls.payout(config)}/confirmThirdParty`, params, { config });
  },
  decline(params: ReviewPayoutRequest, config: AdyenConfig): Promise<Result<ReviewPayoutResponse>> {
    return post(`${urls.payout(config)}/declineThirdParty`, params, { config });
  },
  instantPayout(
    params: InstantPayoutRequest,
    config: AdyenConfig,
  ): Promise<Result<PayoutResponse>> {
    return post(`${urls.payout(config)}/payout`, params, { config });
  },
};

// ─── Terminal ─────────────────────────────────────────────────────────────────

function terminalRequest(
  action: string,
  params: NexoSaleToPOIRequest,
  config: AdyenConfig,
): Promise<Result<NexoSaleToPOIResponse>> {
  return post(`${urls.terminalSync(config)}/async/${action}`, params, { config });
}

export const terminal = {
  login: (
    params: NexoSaleToPOIRequest,
    config: AdyenConfig,
  ): Promise<Result<NexoSaleToPOIResponse>> => terminalRequest("login", params, config),
  logout: (
    params: NexoSaleToPOIRequest,
    config: AdyenConfig,
  ): Promise<Result<NexoSaleToPOIResponse>> => terminalRequest("logout", params, config),
  enableService: (
    params: NexoSaleToPOIRequest,
    config: AdyenConfig,
  ): Promise<Result<NexoSaleToPOIResponse>> => terminalRequest("enableservice", params, config),
  admin: (
    params: NexoSaleToPOIRequest,
    config: AdyenConfig,
  ): Promise<Result<NexoSaleToPOIResponse>> => terminalRequest("admin", params, config),
  payment: (
    params: NexoSaleToPOIRequest,
    config: AdyenConfig,
  ): Promise<Result<NexoSaleToPOIResponse>> => terminalRequest("payment", params, config),
  cardAcquisition: (
    params: NexoSaleToPOIRequest,
    config: AdyenConfig,
  ): Promise<Result<NexoSaleToPOIResponse>> => terminalRequest("cardacquisition", params, config),
  storedValue: (
    params: NexoSaleToPOIRequest,
    config: AdyenConfig,
  ): Promise<Result<NexoSaleToPOIResponse>> => terminalRequest("storedvalue", params, config),
  reversal: (
    params: NexoSaleToPOIRequest,
    config: AdyenConfig,
  ): Promise<Result<NexoSaleToPOIResponse>> => terminalRequest("reversal", params, config),
  reconciliation: (
    params: NexoSaleToPOIRequest,
    config: AdyenConfig,
  ): Promise<Result<NexoSaleToPOIResponse>> => terminalRequest("reconciliation", params, config),
  getTotals: (
    params: NexoSaleToPOIRequest,
    config: AdyenConfig,
  ): Promise<Result<NexoSaleToPOIResponse>> => terminalRequest("gettotals", params, config),
  balanceInquiry: (
    params: NexoSaleToPOIRequest,
    config: AdyenConfig,
  ): Promise<Result<NexoSaleToPOIResponse>> => terminalRequest("balanceinquiry", params, config),
  transactionStatus: (
    params: NexoSaleToPOIRequest,
    config: AdyenConfig,
  ): Promise<Result<NexoSaleToPOIResponse>> => terminalRequest("transactionstatus", params, config),
  abort: (
    params: NexoSaleToPOIRequest,
    config: AdyenConfig,
  ): Promise<Result<NexoSaleToPOIResponse>> => terminalRequest("abort", params, config),
  diagnosis: (
    params: NexoSaleToPOIRequest,
    config: AdyenConfig,
  ): Promise<Result<NexoSaleToPOIResponse>> => terminalRequest("diagnosis", params, config),
  display: (
    params: NexoSaleToPOIRequest,
    config: AdyenConfig,
  ): Promise<Result<NexoSaleToPOIResponse>> => terminalRequest("display", params, config),
  input: (
    params: NexoSaleToPOIRequest,
    config: AdyenConfig,
  ): Promise<Result<NexoSaleToPOIResponse>> => terminalRequest("input", params, config),
  print: (
    params: NexoSaleToPOIRequest,
    config: AdyenConfig,
  ): Promise<Result<NexoSaleToPOIResponse>> => terminalRequest("print", params, config),
  cardReaderApdu: (
    params: NexoSaleToPOIRequest,
    config: AdyenConfig,
  ): Promise<Result<NexoSaleToPOIResponse>> => terminalRequest("cardreaderapdu", params, config),
};

// ─── Cloud Device ─────────────────────────────────────────────────────────────

export const cloudDevice = {
  sendMessage(
    params: NexoSaleToPOIRequest,
    config: AdyenConfig,
  ): Promise<Result<NexoSaleToPOIResponse>> {
    return post(`${urls.cloudDevice(config)}/message`, params, { config });
  },
  getTerminals(
    query: Record<string, string | number | boolean>,
    config: AdyenConfig,
  ): Promise<Result<{ terminals?: readonly string[] }>> {
    return get(`${urls.cloudDevice(config)}/terminals`, { config, query });
  },
};

// ─── SoftPOS ─────────────────────────────────────────────────────────────────

export const softpos = {
  createSession(
    params: { merchantAccount: string; reference?: string; [key: string]: unknown },
    config: AdyenConfig,
  ): Promise<Result<{ id?: string; token?: string; expiresAt?: string }>> {
    return post(`${urls.softpos(config)}/auth/certificate`, params, { config });
  },
};

// ─── Payments App ─────────────────────────────────────────────────────────────

interface BoardingTokenResponse {
  readonly boardingToken?: string;
  readonly installationId?: string;
}

interface PaymentsAppInstallation {
  readonly installationId?: string;
  readonly merchantId?: string;
  readonly storeId?: string;
  readonly status?: string;
}

export const paymentsApp = {
  createBoardingTokenMerchant(
    merchantId: string,
    params: { nexoVersion?: string },
    config: AdyenConfig,
  ): Promise<Result<BoardingTokenResponse>> {
    return post(
      `${urls.management(config)}/merchants/${merchantId}/generatePaymentsAppBoardingToken`,
      params,
      { config },
    );
  },
  createBoardingTokenStore(
    merchantId: string,
    storeId: string,
    params: { nexoVersion?: string },
    config: AdyenConfig,
  ): Promise<Result<BoardingTokenResponse>> {
    return post(
      `${urls.management(config)}/merchants/${merchantId}/stores/${storeId}/generatePaymentsAppBoardingToken`,
      params,
      { config },
    );
  },
  listMerchant(
    merchantId: string,
    config: AdyenConfig,
  ): Promise<Result<{ data?: readonly PaymentsAppInstallation[] }>> {
    return get(`${urls.management(config)}/merchants/${merchantId}/paymentsApps`, { config });
  },
  listStore(
    merchantId: string,
    storeId: string,
    config: AdyenConfig,
  ): Promise<Result<{ data?: readonly PaymentsAppInstallation[] }>> {
    return get(
      `${urls.management(config)}/merchants/${merchantId}/stores/${storeId}/paymentsApps`,
      { config },
    );
  },
  revoke(merchantId: string, installationId: string, config: AdyenConfig): Promise<Result<null>> {
    return post(
      `${urls.management(config)}/merchants/${merchantId}/paymentsApps/${installationId}/revoke`,
      {},
      { config },
    );
  },
};

// ─── POS Mobile (deprecated) ──────────────────────────────────────────────────

export const posMobile = {
  createSession(
    params: { merchantAccount: string; reference?: string; [key: string]: unknown },
    config: AdyenConfig,
  ): Promise<Result<{ id?: string; sessionData?: string }>> {
    const base =
      config.environment === "live"
        ? "https://checkout-live.adyen.com/possdk/v68"
        : "https://checkout-test.adyen.com/possdk/v68";
    return post(`${base}/sessions`, params, { config });
  },
};

// ─── PostFM Terminal Management (deprecated) ──────────────────────────────────

interface PostFMTerminal {
  readonly companyAccount?: string;
  readonly merchantAccount?: string;
  readonly merchantInventory?: boolean;
  readonly storeCode?: string;
  readonly terminal?: string;
}

export const postfm = {
  assign(
    params: { merchantAccount: string; stores?: readonly string[]; terminals?: readonly string[] },
    config: AdyenConfig,
  ): Promise<Result<{ assignedTerminals?: readonly string[] }>> {
    return post(`${urls.postfm(config)}/assignTerminals`, params, { config });
  },
  findTerminal(params: { terminal: string }, config: AdyenConfig): Promise<Result<PostFMTerminal>> {
    return post(`${urls.postfm(config)}/findTerminal`, params, { config });
  },
  getStores(
    params: { merchantAccount: string; companyAccount?: string },
    config: AdyenConfig,
  ): Promise<Result<{ stores?: readonly string[] }>> {
    return post(`${urls.postfm(config)}/getStoresUnderAccount`, params, { config });
  },
  getTerminal(params: { terminal: string }, config: AdyenConfig): Promise<Result<PostFMTerminal>> {
    return post(`${urls.postfm(config)}/getTerminalDetails`, params, { config });
  },
  listTerminals(
    params: { merchantAccount: string; companyAccount?: string },
    config: AdyenConfig,
  ): Promise<Result<{ terminals?: readonly string[] }>> {
    return post(`${urls.postfm(config)}/getTerminalsUnderAccount`, params, { config });
  },
};

// ─── Classic Payments ─────────────────────────────────────────────────────────

export const classicPayments = {
  authorise(params: CreatePaymentRequest, config: AdyenConfig): Promise<Result<PayoutResponse>> {
    return post(`${urls.payment(config)}/authorise`, params, { config });
  },
  authorise3d(params: CreatePaymentRequest, config: AdyenConfig): Promise<Result<PayoutResponse>> {
    return post(`${urls.payment(config)}/authorise3d`, params, { config });
  },
  authorise3ds2(
    params: CreatePaymentRequest,
    config: AdyenConfig,
  ): Promise<Result<PayoutResponse>> {
    return post(`${urls.payment(config)}/authorise3ds2`, params, { config });
  },
  getAuthenticationResult(
    params: { merchantAccount: string; pspReference: string },
    config: AdyenConfig,
  ): Promise<Result<{ threeDS2Result?: Record<string, string> }>> {
    return post(`${urls.payment(config)}/getAuthenticationResult`, params, { config });
  },
  retrieve3ds2Result(
    params: { merchantAccount: string; pspReference: string },
    config: AdyenConfig,
  ): Promise<Result<{ threeDS2Result?: Record<string, string> }>> {
    return post(`${urls.payment(config)}/retrieve3ds2Result`, params, { config });
  },
  capture(
    params: ModificationRequest & { merchantAccount: string; originalReference: string },
    config: AdyenConfig,
  ): Promise<Result<PayoutResponse>> {
    return post(`${urls.payment(config)}/capture`, params, { config });
  },
  cancel(
    params: ModificationRequest & { merchantAccount: string; originalReference: string },
    config: AdyenConfig,
  ): Promise<Result<PayoutResponse>> {
    return post(`${urls.payment(config)}/cancel`, params, { config });
  },
  refund(
    params: ModificationRequest & { merchantAccount: string; originalReference: string },
    config: AdyenConfig,
  ): Promise<Result<PayoutResponse>> {
    return post(`${urls.payment(config)}/refund`, params, { config });
  },
  cancelOrRefund(
    params: ModificationRequest & { merchantAccount: string; originalReference: string },
    config: AdyenConfig,
  ): Promise<Result<PayoutResponse>> {
    return post(`${urls.payment(config)}/cancelOrRefund`, params, { config });
  },
  technicalCancel(
    params: ModificationRequest & { merchantAccount: string; originalReference: string },
    config: AdyenConfig,
  ): Promise<Result<PayoutResponse>> {
    return post(`${urls.payment(config)}/technicalCancel`, params, { config });
  },
  adjustAuthorisation(
    params: ModificationRequest & { merchantAccount: string; originalReference: string },
    config: AdyenConfig,
  ): Promise<Result<PayoutResponse>> {
    return post(`${urls.payment(config)}/adjustAuthorisation`, params, { config });
  },
  donate(
    params: {
      merchantAccount: string;
      originalReference: string;
      donationAccount: string;
      amount: Amount;
      reference: string;
    },
    config: AdyenConfig,
  ): Promise<Result<PayoutResponse>> {
    return post(`${urls.payment(config)}/donate`, params, { config });
  },
  voidPendingRefund(
    params: { merchantAccount: string; originalReference: string },
    config: AdyenConfig,
  ): Promise<Result<PayoutResponse>> {
    return post(`${urls.payment(config)}/voidPendingRefund`, params, { config });
  },
};

// ─── Classic Platforms: Account ───────────────────────────────────────────────

function classicAccountUrl(config: AdyenConfig): string {
  return config.environment === "live"
    ? `https://cal-live.adyen.com/cal/services/Account/v${config.classicAccountApiVersion}`
    : `https://cal-test.adyen.com/cal/services/Account/v${config.classicAccountApiVersion}`;
}

type ClassicReq = Record<string, unknown>;
type ClassicRes = Record<string, unknown>;

export const classicAccount = {
  createAccountHolder: (p: ClassicReq, c: AdyenConfig): Promise<Result<ClassicRes>> =>
    post(`${classicAccountUrl(c)}/createAccountHolder`, p, { config: c }),
  getAccountHolder: (p: ClassicReq, c: AdyenConfig): Promise<Result<ClassicRes>> =>
    post(`${classicAccountUrl(c)}/getAccountHolder`, p, { config: c }),
  updateAccountHolder: (p: ClassicReq, c: AdyenConfig): Promise<Result<ClassicRes>> =>
    post(`${classicAccountUrl(c)}/updateAccountHolder`, p, { config: c }),
  updateAccountHolderState: (p: ClassicReq, c: AdyenConfig): Promise<Result<ClassicRes>> =>
    post(`${classicAccountUrl(c)}/updateAccountHolderState`, p, { config: c }),
  suspendAccountHolder: (p: ClassicReq, c: AdyenConfig): Promise<Result<ClassicRes>> =>
    post(`${classicAccountUrl(c)}/suspendAccountHolder`, p, { config: c }),
  unsuspendAccountHolder: (p: ClassicReq, c: AdyenConfig): Promise<Result<ClassicRes>> =>
    post(`${classicAccountUrl(c)}/unSuspendAccountHolder`, p, { config: c }),
  closeAccountHolder: (p: ClassicReq, c: AdyenConfig): Promise<Result<ClassicRes>> =>
    post(`${classicAccountUrl(c)}/closeAccountHolder`, p, { config: c }),
  getTaxForm: (p: ClassicReq, c: AdyenConfig): Promise<Result<ClassicRes>> =>
    post(`${classicAccountUrl(c)}/getTaxForm`, p, { config: c }),
  closeStores: (p: ClassicReq, c: AdyenConfig): Promise<Result<ClassicRes>> =>
    post(`${classicAccountUrl(c)}/closeStores`, p, { config: c }),
  createAccount: (p: ClassicReq, c: AdyenConfig): Promise<Result<ClassicRes>> =>
    post(`${classicAccountUrl(c)}/createAccount`, p, { config: c }),
  updateAccount: (p: ClassicReq, c: AdyenConfig): Promise<Result<ClassicRes>> =>
    post(`${classicAccountUrl(c)}/updateAccount`, p, { config: c }),
  closeAccount: (p: ClassicReq, c: AdyenConfig): Promise<Result<ClassicRes>> =>
    post(`${classicAccountUrl(c)}/closeAccount`, p, { config: c }),
  uploadDocument: (p: ClassicReq, c: AdyenConfig): Promise<Result<ClassicRes>> =>
    post(`${classicAccountUrl(c)}/uploadDocument`, p, { config: c }),
  getUploadedDocuments: (p: ClassicReq, c: AdyenConfig): Promise<Result<ClassicRes>> =>
    post(`${classicAccountUrl(c)}/getUploadedDocuments`, p, { config: c }),
  checkAccountHolder: (p: ClassicReq, c: AdyenConfig): Promise<Result<ClassicRes>> =>
    post(`${classicAccountUrl(c)}/checkAccountHolder`, p, { config: c }),
  deleteBankAccounts: (p: ClassicReq, c: AdyenConfig): Promise<Result<ClassicRes>> =>
    post(`${classicAccountUrl(c)}/deleteBankAccounts`, p, { config: c }),
  deletePayoutMethods: (p: ClassicReq, c: AdyenConfig): Promise<Result<ClassicRes>> =>
    post(`${classicAccountUrl(c)}/deletePayoutMethods`, p, { config: c }),
  deleteLegalArrangements: (p: ClassicReq, c: AdyenConfig): Promise<Result<ClassicRes>> =>
    post(`${classicAccountUrl(c)}/deleteLegalArrangements`, p, { config: c }),
  deleteShareholders: (p: ClassicReq, c: AdyenConfig): Promise<Result<ClassicRes>> =>
    post(`${classicAccountUrl(c)}/deleteShareholders`, p, { config: c }),
  deleteSignatories: (p: ClassicReq, c: AdyenConfig): Promise<Result<ClassicRes>> =>
    post(`${classicAccountUrl(c)}/deleteSignatories`, p, { config: c }),
};

// ─── Classic Platforms: Fund ──────────────────────────────────────────────────

function classicFundUrl(config: AdyenConfig): string {
  return config.environment === "live"
    ? `https://cal-live.adyen.com/cal/services/Fund/v${config.classicFundApiVersion}`
    : `https://cal-test.adyen.com/cal/services/Fund/v${config.classicFundApiVersion}`;
}

export const classicFund = {
  accountHolderBalance: (p: ClassicReq, c: AdyenConfig): Promise<Result<ClassicRes>> =>
    post(`${classicFundUrl(c)}/accountHolderBalance`, p, { config: c }),
  transactionList: (p: ClassicReq, c: AdyenConfig): Promise<Result<ClassicRes>> =>
    post(`${classicFundUrl(c)}/accountHolderTransactionList`, p, { config: c }),
  payoutAccountHolder: (p: ClassicReq, c: AdyenConfig): Promise<Result<ClassicRes>> =>
    post(`${classicFundUrl(c)}/payoutAccountHolder`, p, { config: c }),
  transferFunds: (p: ClassicReq, c: AdyenConfig): Promise<Result<ClassicRes>> =>
    post(`${classicFundUrl(c)}/transferFunds`, p, { config: c }),
  refundFundsTransfer: (p: ClassicReq, c: AdyenConfig): Promise<Result<ClassicRes>> =>
    post(`${classicFundUrl(c)}/refundFundsTransfer`, p, { config: c }),
  setupBeneficiary: (p: ClassicReq, c: AdyenConfig): Promise<Result<ClassicRes>> =>
    post(`${classicFundUrl(c)}/setupBeneficiary`, p, { config: c }),
  refundNotPaidOutTransfers: (p: ClassicReq, c: AdyenConfig): Promise<Result<ClassicRes>> =>
    post(`${classicFundUrl(c)}/refundNotPaidOutTransfers`, p, { config: c }),
  debitAccountHolder: (p: ClassicReq, c: AdyenConfig): Promise<Result<ClassicRes>> =>
    post(`${classicFundUrl(c)}/debitAccountHolder`, p, { config: c }),
};

// ─── Classic Platforms: HOP ───────────────────────────────────────────────────

function classicHopUrl(config: AdyenConfig): string {
  return config.environment === "live"
    ? "https://cal-live.adyen.com/cal/services/Hop/v6"
    : "https://cal-test.adyen.com/cal/services/Hop/v6";
}

export const classicHop = {
  getOnboardingUrl: (p: ClassicReq, c: AdyenConfig): Promise<Result<{ redirectUrl?: string }>> =>
    post(`${classicHopUrl(c)}/getOnboardingUrl`, p, { config: c }),
  getPciQuestionnaireUrl: (
    p: ClassicReq,
    c: AdyenConfig,
  ): Promise<Result<{ redirectUrl?: string }>> =>
    post(`${classicHopUrl(c)}/getPciQuestionnaireUrl`, p, { config: c }),
};

// ─── Classic Platforms: Notification Config ───────────────────────────────────

function classicNotifUrl(config: AdyenConfig): string {
  return config.environment === "live"
    ? "https://cal-live.adyen.com/cal/services/Notification/v6"
    : "https://cal-test.adyen.com/cal/services/Notification/v6";
}

export const classicNotificationConfig = {
  create: (p: ClassicReq, c: AdyenConfig): Promise<Result<ClassicRes>> =>
    post(`${classicNotifUrl(c)}/createNotificationConfiguration`, p, { config: c }),
  get: (p: ClassicReq, c: AdyenConfig): Promise<Result<ClassicRes>> =>
    post(`${classicNotifUrl(c)}/getNotificationConfiguration`, p, { config: c }),
  list: (c: AdyenConfig): Promise<Result<ClassicRes>> =>
    post(`${classicNotifUrl(c)}/getNotificationConfigurationList`, {}, { config: c }),
  test: (p: ClassicReq, c: AdyenConfig): Promise<Result<ClassicRes>> =>
    post(`${classicNotifUrl(c)}/testNotificationConfiguration`, p, { config: c }),
  update: (p: ClassicReq, c: AdyenConfig): Promise<Result<ClassicRes>> =>
    post(`${classicNotifUrl(c)}/updateNotificationConfiguration`, p, { config: c }),
  delete: (p: ClassicReq, c: AdyenConfig): Promise<Result<ClassicRes>> =>
    post(`${classicNotifUrl(c)}/deleteNotificationConfigurations`, p, { config: c }),
};

export function managementUrl(config: AdyenConfig): string {
  return urls.management(config);
}
