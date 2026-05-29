import type {
  FxCalculateRequest,
  FxCalculateResponse,
  LegalEntity,
  CreateLegalEntityRequest,
  CheckVerificationErrorsResponse,
  TransferInstrument,
  CreateTransferInstrumentRequest,
  BusinessLine,
  CreateBusinessLineRequest,
  LegalEntityDocument,
  UploadDocumentRequest,
  TermsOfServiceRequest,
  TermsOfServiceResponse,
  AcceptTermsOfServiceRequest,
  AcceptTermsOfServiceResponse,
  TermsOfServiceAcceptanceInfo,
  BalancePlatform,
  AccountHolder,
  CreateAccountHolderRequest,
  BalanceAccount,
  CreateBalanceAccountRequest,
  PaymentInstrument,
  CreatePaymentInstrumentRequest,
  Sweep,
  CreateSweepRequest,
  TransactionRule,
  CreateTransactionRuleRequest,
  BalanceWebhookSetting,
  NetworkToken,
  GrantOffer,
  SessionAuthRequest,
  SessionAuthResponse,
  Transfer,
  CreateTransferRequest,
  ReturnTransferRequest,
  TransactionListResponse,
  CapitalGrant,
  RequestCapitalGrantRequest,
  ConsentRequest,
  ConsentResponse,
  PaginatedResponse,
  RaiseDisputeRequest,
  RaiseDisputeResponse,
  DisputeAttachment,
  DisputeRecord,
  DynamicOffer,
  CapitalDisbursement,
  Amount,
  BalanceControlBalance,
} from "../adyen-api-types.js";
import { get, post, patch, del } from "../http.js";
import { urls, type AdyenConfig, type Result } from "../types.js";

// ─── Foreign Exchange ────────────────────────────────────────────────────────

export const foreignExchange = {
  /** Calculate an amount in a different currency. */
  calculate(params: FxCalculateRequest, config: AdyenConfig): Promise<Result<FxCalculateResponse>> {
    return post(`${urls.foreignExchange(config)}/rates/calculate`, params, { config });
  },
};

// ─── Legal Entity ────────────────────────────────────────────────────────────

export const legalEntity = {
  // Legal entities
  create(params: CreateLegalEntityRequest, config: AdyenConfig): Promise<Result<LegalEntity>> {
    return post(`${urls.legalEntity(config)}/legalEntities`, params, { config });
  },
  get(id: string, config: AdyenConfig): Promise<Result<LegalEntity>> {
    return get(`${urls.legalEntity(config)}/legalEntities/${id}`, { config });
  },
  update(
    id: string,
    params: Partial<CreateLegalEntityRequest>,
    config: AdyenConfig,
  ): Promise<Result<LegalEntity>> {
    return patch(`${urls.legalEntity(config)}/legalEntities/${id}`, params, { config });
  },
  getBusinessLines(
    id: string,
    config: AdyenConfig,
  ): Promise<Result<{ businessLines?: readonly BusinessLine[] }>> {
    return get(`${urls.legalEntity(config)}/legalEntities/${id}/businessLines`, { config });
  },
  checkVerificationErrors(
    id: string,
    config: AdyenConfig,
  ): Promise<Result<CheckVerificationErrorsResponse>> {
    return post(
      `${urls.legalEntity(config)}/legalEntities/${id}/checkVerificationErrors`,
      {},
      { config },
    );
  },
  confirmDataReview(
    id: string,
    config: AdyenConfig,
  ): Promise<Result<{ dataReviewConfirmedAt?: string }>> {
    return post(
      `${urls.legalEntity(config)}/legalEntities/${id}/confirmDataReview`,
      {},
      { config },
    );
  },
  requestPeriodicReview(
    id: string,
    config: AdyenConfig,
  ): Promise<Result<{ reviewReference?: string }>> {
    return post(
      `${urls.legalEntity(config)}/legalEntities/${id}/requestPeriodicReview`,
      {},
      { config },
    );
  },

  // Transfer instruments
  createTransferInstrument(
    params: CreateTransferInstrumentRequest,
    config: AdyenConfig,
  ): Promise<Result<TransferInstrument>> {
    return post(`${urls.legalEntity(config)}/transferInstruments`, params, { config });
  },
  getTransferInstrument(id: string, config: AdyenConfig): Promise<Result<TransferInstrument>> {
    return get(`${urls.legalEntity(config)}/transferInstruments/${id}`, { config });
  },
  updateTransferInstrument(
    id: string,
    params: Partial<CreateTransferInstrumentRequest>,
    config: AdyenConfig,
  ): Promise<Result<TransferInstrument>> {
    return patch(`${urls.legalEntity(config)}/transferInstruments/${id}`, params, { config });
  },
  deleteTransferInstrument(id: string, config: AdyenConfig): Promise<Result<null>> {
    return del(`${urls.legalEntity(config)}/transferInstruments/${id}`, { config });
  },

  // Business lines
  createBusinessLine(
    params: CreateBusinessLineRequest,
    config: AdyenConfig,
  ): Promise<Result<BusinessLine>> {
    return post(`${urls.legalEntity(config)}/businessLines`, params, { config });
  },
  getBusinessLine(id: string, config: AdyenConfig): Promise<Result<BusinessLine>> {
    return get(`${urls.legalEntity(config)}/businessLines/${id}`, { config });
  },
  updateBusinessLine(
    id: string,
    params: Partial<CreateBusinessLineRequest>,
    config: AdyenConfig,
  ): Promise<Result<BusinessLine>> {
    return patch(`${urls.legalEntity(config)}/businessLines/${id}`, params, { config });
  },
  deleteBusinessLine(id: string, config: AdyenConfig): Promise<Result<null>> {
    return del(`${urls.legalEntity(config)}/businessLines/${id}`, { config });
  },

  // Documents
  uploadDocument(
    params: UploadDocumentRequest,
    config: AdyenConfig,
  ): Promise<Result<LegalEntityDocument>> {
    return post(`${urls.legalEntity(config)}/documents`, params, { config });
  },
  getDocument(id: string, config: AdyenConfig): Promise<Result<LegalEntityDocument>> {
    return get(`${urls.legalEntity(config)}/documents/${id}`, { config });
  },
  updateDocument(
    id: string,
    params: Partial<UploadDocumentRequest>,
    config: AdyenConfig,
  ): Promise<Result<LegalEntityDocument>> {
    return patch(`${urls.legalEntity(config)}/documents/${id}`, params, { config });
  },
  deleteDocument(id: string, config: AdyenConfig): Promise<Result<null>> {
    return del(`${urls.legalEntity(config)}/documents/${id}`, { config });
  },

  // Terms of Service
  getToS(
    id: string,
    params: TermsOfServiceRequest,
    config: AdyenConfig,
  ): Promise<Result<TermsOfServiceResponse>> {
    return post(`${urls.legalEntity(config)}/legalEntities/${id}/termsOfService`, params, {
      config,
    });
  },
  acceptToS(
    id: string,
    tosDocId: string,
    params: AcceptTermsOfServiceRequest,
    config: AdyenConfig,
  ): Promise<Result<AcceptTermsOfServiceResponse>> {
    return patch(
      `${urls.legalEntity(config)}/legalEntities/${id}/termsOfService/${tosDocId}`,
      params,
      { config },
    );
  },
  getToSAcceptanceInfo(
    id: string,
    config: AdyenConfig,
  ): Promise<Result<{ termsOfServiceAcceptanceInfos?: readonly TermsOfServiceAcceptanceInfo[] }>> {
    return get(`${urls.legalEntity(config)}/legalEntities/${id}/termsOfServiceAcceptanceInfos`, {
      config,
    });
  },
  getAcceptedToSDocument(
    id: string,
    acceptanceRef: string,
    config: AdyenConfig,
  ): Promise<Result<TermsOfServiceResponse>> {
    return get(
      `${urls.legalEntity(config)}/legalEntities/${id}/acceptedTermsOfServiceDocument/${acceptanceRef}`,
      { config },
    );
  },
};

// ─── Balance Platform ─────────────────────────────────────────────────────────

export const balancePlatform = {
  // Platform
  get(id: string, config: AdyenConfig): Promise<Result<BalancePlatform>> {
    return get(`${urls.balancePlatform(config)}/balancePlatforms/${id}`, { config });
  },
  listAccountHolders(
    id: string,
    query: Record<string, string | number | boolean> = {},
    config: AdyenConfig,
  ): Promise<Result<PaginatedResponse<AccountHolder>>> {
    return get(`${urls.balancePlatform(config)}/balancePlatforms/${id}/accountHolders`, {
      config,
      query,
    });
  },
  listPlatformTransactionRules(
    id: string,
    config: AdyenConfig,
  ): Promise<Result<{ transactionRules?: readonly TransactionRule[] }>> {
    return get(`${urls.balancePlatform(config)}/balancePlatforms/${id}/transactionRules`, {
      config,
    });
  },

  // Account Holders
  createAccountHolder(
    params: CreateAccountHolderRequest,
    config: AdyenConfig,
  ): Promise<Result<AccountHolder>> {
    return post(`${urls.balancePlatform(config)}/accountHolders`, params, { config });
  },
  getAccountHolder(id: string, config: AdyenConfig): Promise<Result<AccountHolder>> {
    return get(`${urls.balancePlatform(config)}/accountHolders/${id}`, { config });
  },
  updateAccountHolder(
    id: string,
    params: Partial<CreateAccountHolderRequest>,
    config: AdyenConfig,
  ): Promise<Result<AccountHolder>> {
    return patch(`${urls.balancePlatform(config)}/accountHolders/${id}`, params, { config });
  },
  listBalanceAccounts(
    holderId: string,
    config: AdyenConfig,
  ): Promise<Result<PaginatedResponse<BalanceAccount>>> {
    return get(`${urls.balancePlatform(config)}/accountHolders/${holderId}/balanceAccounts`, {
      config,
    });
  },
  getTaxForm(
    holderId: string,
    query: Record<string, string | number | boolean>,
    config: AdyenConfig,
  ): Promise<Result<{ content?: string; contentType?: string }>> {
    return get(`${urls.balancePlatform(config)}/accountHolders/${holderId}/taxForms`, {
      config,
      query,
    });
  },
  getTaxFormSummary(
    holderId: string,
    query: Record<string, string | number | boolean> = {},
    config: AdyenConfig,
  ): Promise<Result<{ taxFormSummaries?: readonly Record<string, string>[] }>> {
    return get(`${urls.balancePlatform(config)}/accountHolders/${holderId}/taxFormSummary`, {
      config,
      query,
    });
  },
  listAccountHolderTransactionRules(
    holderId: string,
    config: AdyenConfig,
  ): Promise<Result<{ transactionRules?: readonly TransactionRule[] }>> {
    return get(`${urls.balancePlatform(config)}/accountHolders/${holderId}/transactionRules`, {
      config,
    });
  },

  // Balance Accounts
  createBalanceAccount(
    params: CreateBalanceAccountRequest,
    config: AdyenConfig,
  ): Promise<Result<BalanceAccount>> {
    return post(`${urls.balancePlatform(config)}/balanceAccounts`, params, { config });
  },
  getBalanceAccount(id: string, config: AdyenConfig): Promise<Result<BalanceAccount>> {
    return get(`${urls.balancePlatform(config)}/balanceAccounts/${id}`, { config });
  },
  updateBalanceAccount(
    id: string,
    params: Partial<CreateBalanceAccountRequest>,
    config: AdyenConfig,
  ): Promise<Result<BalanceAccount>> {
    return patch(`${urls.balancePlatform(config)}/balanceAccounts/${id}`, params, { config });
  },
  listPaymentInstruments(
    accountId: string,
    config: AdyenConfig,
  ): Promise<Result<PaginatedResponse<PaymentInstrument>>> {
    return get(`${urls.balancePlatform(config)}/balanceAccounts/${accountId}/paymentInstruments`, {
      config,
    });
  },
  listBalanceAccountTransactionRules(
    accountId: string,
    config: AdyenConfig,
  ): Promise<Result<{ transactionRules?: readonly TransactionRule[] }>> {
    return get(`${urls.balancePlatform(config)}/balanceAccounts/${accountId}/transactionRules`, {
      config,
    });
  },

  // Sweeps
  createSweep(
    accountId: string,
    params: CreateSweepRequest,
    config: AdyenConfig,
  ): Promise<Result<Sweep>> {
    return post(`${urls.balancePlatform(config)}/balanceAccounts/${accountId}/sweeps`, params, {
      config,
    });
  },
  listSweeps(accountId: string, config: AdyenConfig): Promise<Result<PaginatedResponse<Sweep>>> {
    return get(`${urls.balancePlatform(config)}/balanceAccounts/${accountId}/sweeps`, { config });
  },
  getSweep(accountId: string, sweepId: string, config: AdyenConfig): Promise<Result<Sweep>> {
    return get(`${urls.balancePlatform(config)}/balanceAccounts/${accountId}/sweeps/${sweepId}`, {
      config,
    });
  },
  updateSweep(
    accountId: string,
    sweepId: string,
    params: Partial<CreateSweepRequest>,
    config: AdyenConfig,
  ): Promise<Result<Sweep>> {
    return patch(
      `${urls.balancePlatform(config)}/balanceAccounts/${accountId}/sweeps/${sweepId}`,
      params,
      { config },
    );
  },
  deleteSweep(accountId: string, sweepId: string, config: AdyenConfig): Promise<Result<null>> {
    return del(`${urls.balancePlatform(config)}/balanceAccounts/${accountId}/sweeps/${sweepId}`, {
      config,
    });
  },

  // Balance Webhook Settings
  createBalanceWebhookSetting(
    accountId: string,
    params: BalanceWebhookSetting,
    config: AdyenConfig,
  ): Promise<Result<BalanceWebhookSetting>> {
    return post(
      `${urls.balancePlatform(config)}/balanceAccounts/${accountId}/balanceWebhooks`,
      params,
      { config },
    );
  },
  listBalanceWebhookSettings(
    accountId: string,
    config: AdyenConfig,
  ): Promise<Result<PaginatedResponse<BalanceWebhookSetting>>> {
    return get(`${urls.balancePlatform(config)}/balanceAccounts/${accountId}/balanceWebhooks`, {
      config,
    });
  },
  getBalanceWebhookSetting(
    accountId: string,
    webhookId: string,
    config: AdyenConfig,
  ): Promise<Result<BalanceWebhookSetting>> {
    return get(
      `${urls.balancePlatform(config)}/balanceAccounts/${accountId}/balanceWebhooks/${webhookId}`,
      { config },
    );
  },
  updateBalanceWebhookSetting(
    accountId: string,
    webhookId: string,
    params: Partial<BalanceWebhookSetting>,
    config: AdyenConfig,
  ): Promise<Result<BalanceWebhookSetting>> {
    return patch(
      `${urls.balancePlatform(config)}/balanceAccounts/${accountId}/balanceWebhooks/${webhookId}`,
      params,
      { config },
    );
  },
  deleteBalanceWebhookSetting(
    accountId: string,
    webhookId: string,
    config: AdyenConfig,
  ): Promise<Result<null>> {
    return del(
      `${urls.balancePlatform(config)}/balanceAccounts/${accountId}/balanceWebhooks/${webhookId}`,
      { config },
    );
  },

  // Payment Instruments
  createPaymentInstrument(
    params: CreatePaymentInstrumentRequest,
    config: AdyenConfig,
  ): Promise<Result<PaymentInstrument>> {
    return post(`${urls.balancePlatform(config)}/paymentInstruments`, params, { config });
  },
  getPaymentInstrument(id: string, config: AdyenConfig): Promise<Result<PaymentInstrument>> {
    return get(`${urls.balancePlatform(config)}/paymentInstruments/${id}`, { config });
  },
  updatePaymentInstrument(
    id: string,
    params: Partial<CreatePaymentInstrumentRequest>,
    config: AdyenConfig,
  ): Promise<Result<PaymentInstrument>> {
    return patch(`${urls.balancePlatform(config)}/paymentInstruments/${id}`, params, { config });
  },
  listPaymentInstrumentTransactionRules(
    id: string,
    config: AdyenConfig,
  ): Promise<Result<{ transactionRules?: readonly TransactionRule[] }>> {
    return get(`${urls.balancePlatform(config)}/paymentInstruments/${id}/transactionRules`, {
      config,
    });
  },
  getPaymentInstrumentReveal(
    id: string,
    config: AdyenConfig,
  ): Promise<Result<{ pan?: string; cvv?: string }>> {
    return get(`${urls.balancePlatform(config)}/paymentInstruments/${id}/reveal`, { config });
  },
  listNetworkTokens(
    id: string,
    config: AdyenConfig,
  ): Promise<Result<PaginatedResponse<NetworkToken>>> {
    return get(`${urls.balancePlatform(config)}/paymentInstruments/${id}/networkTokens`, {
      config,
    });
  },
  getNetworkToken(
    id: string,
    networkTokenId: string,
    config: AdyenConfig,
  ): Promise<Result<NetworkToken>> {
    return get(
      `${urls.balancePlatform(config)}/paymentInstruments/${id}/networkTokens/${networkTokenId}`,
      { config },
    );
  },
  updateNetworkToken(
    id: string,
    networkTokenId: string,
    params: { status?: string },
    config: AdyenConfig,
  ): Promise<Result<NetworkToken>> {
    return patch(
      `${urls.balancePlatform(config)}/paymentInstruments/${id}/networkTokens/${networkTokenId}`,
      params,
      { config },
    );
  },

  // Transaction Rules
  createTransactionRule(
    params: CreateTransactionRuleRequest,
    config: AdyenConfig,
  ): Promise<Result<TransactionRule>> {
    return post(`${urls.balancePlatform(config)}/transactionRules`, params, { config });
  },
  getTransactionRule(id: string, config: AdyenConfig): Promise<Result<TransactionRule>> {
    return get(`${urls.balancePlatform(config)}/transactionRules/${id}`, { config });
  },
  updateTransactionRule(
    id: string,
    params: Partial<CreateTransactionRuleRequest>,
    config: AdyenConfig,
  ): Promise<Result<TransactionRule>> {
    return patch(`${urls.balancePlatform(config)}/transactionRules/${id}`, params, { config });
  },
  deleteTransactionRule(id: string, config: AdyenConfig): Promise<Result<null>> {
    return del(`${urls.balancePlatform(config)}/transactionRules/${id}`, { config });
  },

  // Grant Offers (Capital)
  listGrantOffers(config: AdyenConfig): Promise<Result<PaginatedResponse<GrantOffer>>> {
    return get(`${urls.balancePlatform(config)}/grantOffers`, { config });
  },
  getGrantOffer(id: string, config: AdyenConfig): Promise<Result<GrantOffer>> {
    return get(`${urls.balancePlatform(config)}/grantOffers/${id}`, { config });
  },
};

// ─── Session Auth ─────────────────────────────────────────────────────────────

export const sessionAuth = {
  /** Create a short-lived session token for client SDK auth. */
  createSession(
    params: SessionAuthRequest,
    config: AdyenConfig,
  ): Promise<Result<SessionAuthResponse>> {
    return post(`${urls.sessionAuth(config)}/sessions`, params, { config });
  },
};

// ─── Transfers ───────────────────────────────────────────────────────────────

export const transfers = {
  create(params: CreateTransferRequest, config: AdyenConfig): Promise<Result<Transfer>> {
    return post(`${urls.transfers(config)}/transfers`, params, { config });
  },
  approve(
    params: { transferIds?: readonly string[] },
    config: AdyenConfig,
  ): Promise<Result<{ data?: readonly Transfer[] }>> {
    return post(`${urls.transfers(config)}/transfers/approve`, params, { config });
  },
  cancel(
    params: { transferIds?: readonly string[] },
    config: AdyenConfig,
  ): Promise<Result<{ data?: readonly Transfer[] }>> {
    return post(`${urls.transfers(config)}/transfers/cancel`, params, { config });
  },
  returnTransfer(
    transferId: string,
    params: ReturnTransferRequest,
    config: AdyenConfig,
  ): Promise<Result<Transfer>> {
    return post(`${urls.transfers(config)}/transfers/${transferId}/returns`, params, { config });
  },
  list(
    query: Record<string, string | number | boolean> = {},
    config: AdyenConfig,
  ): Promise<Result<TransactionListResponse>> {
    return get(`${urls.transfers(config)}/transfers`, { config, query });
  },
  get(id: string, config: AdyenConfig): Promise<Result<Transfer>> {
    return get(`${urls.transfers(config)}/transfers/${id}`, { config });
  },
  listTransactions(
    query: Record<string, string | number | boolean> = {},
    config: AdyenConfig,
  ): Promise<Result<TransactionListResponse>> {
    return get(`${urls.transfers(config)}/transactions`, { config, query });
  },
  getTransaction(id: string, config: AdyenConfig): Promise<Result<Transfer>> {
    return get(`${urls.transfers(config)}/transactions/${id}`, { config });
  },
  requestGrant(
    params: RequestCapitalGrantRequest,
    config: AdyenConfig,
  ): Promise<Result<CapitalGrant>> {
    return post(`${urls.transfers(config)}/grants`, params, { config });
  },
  getCapitalAccount(config: AdyenConfig): Promise<Result<PaginatedResponse<CapitalGrant>>> {
    return get(`${urls.transfers(config)}/grants`, { config });
  },
};

// ─── Raise Disputes ──────────────────────────────────────────────────────────

export const raiseDisputes = {
  list(
    query: Record<string, string | number | boolean> = {},
    config: AdyenConfig,
  ): Promise<Result<PaginatedResponse<DisputeRecord>>> {
    return get(`${urls.transfers(config)}/disputes`, { config, query });
  },
  raise(params: RaiseDisputeRequest, config: AdyenConfig): Promise<Result<RaiseDisputeResponse>> {
    return post(`${urls.transfers(config)}/disputes`, params, { config });
  },
  get(disputeId: string, config: AdyenConfig): Promise<Result<DisputeRecord>> {
    return get(`${urls.transfers(config)}/disputes/${disputeId}`, { config });
  },
  update(
    disputeId: string,
    params: Partial<RaiseDisputeRequest>,
    config: AdyenConfig,
  ): Promise<Result<DisputeRecord>> {
    return patch(`${urls.transfers(config)}/disputes/${disputeId}`, params, { config });
  },
  listAttachments(
    disputeId: string,
    config: AdyenConfig,
  ): Promise<Result<PaginatedResponse<DisputeAttachment>>> {
    return get(`${urls.transfers(config)}/disputes/${disputeId}/attachments`, { config });
  },
  addAttachment(
    disputeId: string,
    params: DisputeAttachment,
    config: AdyenConfig,
  ): Promise<Result<DisputeAttachment>> {
    return post(`${urls.transfers(config)}/disputes/${disputeId}/attachments`, params, { config });
  },
  getAttachment(
    disputeId: string,
    attachmentId: string,
    config: AdyenConfig,
  ): Promise<Result<DisputeAttachment>> {
    return get(`${urls.transfers(config)}/disputes/${disputeId}/attachments/${attachmentId}`, {
      config,
    });
  },
  deleteAttachment(
    disputeId: string,
    attachmentId: string,
    config: AdyenConfig,
  ): Promise<Result<null>> {
    return del(`${urls.transfers(config)}/disputes/${disputeId}/attachments/${attachmentId}`, {
      config,
    });
  },
};

// ─── Capital ─────────────────────────────────────────────────────────────────

export const capital = {
  listDynamicOffers(config: AdyenConfig): Promise<Result<PaginatedResponse<DynamicOffer>>> {
    return get(`${urls.capital(config)}/dynamicOffers`, { config });
  },
  calculateDynamicOffer(
    offerId: string,
    params: { grantAmount?: Amount },
    config: AdyenConfig,
  ): Promise<Result<DynamicOffer>> {
    return post(`${urls.capital(config)}/dynamicOffers/${offerId}/calculate`, params, { config });
  },
  createGrantOffer(
    offerId: string,
    params: { grantAmount: Amount },
    config: AdyenConfig,
  ): Promise<Result<GrantOffer>> {
    return post(`${urls.capital(config)}/dynamicOffers/${offerId}/grantOffer`, params, { config });
  },
  listGrantOffers(config: AdyenConfig): Promise<Result<PaginatedResponse<GrantOffer>>> {
    return get(`${urls.capital(config)}/grantOffers`, { config });
  },
  getGrantOffer(id: string, config: AdyenConfig): Promise<Result<GrantOffer>> {
    return get(`${urls.capital(config)}/grantOffers/${id}`, { config });
  },
  requestGrant(
    params: RequestCapitalGrantRequest,
    config: AdyenConfig,
  ): Promise<Result<CapitalGrant>> {
    return post(`${urls.capital(config)}/grants`, params, { config });
  },
  listGrants(config: AdyenConfig): Promise<Result<PaginatedResponse<CapitalGrant>>> {
    return get(`${urls.capital(config)}/grants`, { config });
  },
  getGrant(grantId: string, config: AdyenConfig): Promise<Result<CapitalGrant>> {
    return get(`${urls.capital(config)}/grants/${grantId}`, { config });
  },
  listDisbursements(
    grantId: string,
    config: AdyenConfig,
  ): Promise<Result<PaginatedResponse<CapitalDisbursement>>> {
    return get(`${urls.capital(config)}/grants/${grantId}/disbursements`, { config });
  },
  getDisbursement(
    grantId: string,
    disbursementId: string,
    config: AdyenConfig,
  ): Promise<Result<CapitalDisbursement>> {
    return get(`${urls.capital(config)}/grants/${grantId}/disbursements/${disbursementId}`, {
      config,
    });
  },
  updateDisbursement(
    grantId: string,
    disbursementId: string,
    params: Partial<CapitalDisbursement>,
    config: AdyenConfig,
  ): Promise<Result<CapitalDisbursement>> {
    return patch(
      `${urls.capital(config)}/grants/${grantId}/disbursements/${disbursementId}`,
      params,
      { config },
    );
  },
  getGrantAccount(
    id: string,
    config: AdyenConfig,
  ): Promise<Result<{ id?: string; balances?: readonly BalanceControlBalance[] }>> {
    return get(`${urls.capital(config)}/grantAccounts/${id}`, { config });
  },
};

// ─── Open Banking ────────────────────────────────────────────────────────────

export const openBanking = {
  createVerificationRoutes(
    params: ConsentRequest,
    config: AdyenConfig,
  ): Promise<Result<ConsentResponse>> {
    return post(`${urls.openBanking(config)}/accountVerification/routes`, params, { config });
  },
  getVerificationReport(
    code: string,
    config: AdyenConfig,
  ): Promise<
    Result<{
      reportCode?: string;
      status?: string;
      transactions?: readonly Record<string, string>[];
    }>
  > {
    return get(`${urls.openBanking(config)}/accountVerification/reports/${code}`, { config });
  },
};
