import type {
  Company,
  Merchant,
  CreateMerchantRequest,
  Store,
  CreateStoreRequest,
  ManagementUser,
  CreateUserRequest,
  ApiCredential,
  CreateApiCredentialRequest,
  AllowedOrigin,
  AddAllowedOriginRequest,
  GenerateClientKeyResponse,
  WebhookSettings,
  CreateWebhookRequest,
  TestWebhookResponse,
  WebhookKey,
  PaymentMethodSettings,
  UpdatePaymentMethodRequest,
  AddPaymentMethodRequest,
  Terminal,
  ReassignTerminalRequest,
  TerminalAction,
  ScheduleTerminalActionRequest,
  ScheduleTerminalActionResponse,
  TerminalOrder,
  CreateTerminalOrderRequest,
  TerminalSettings,
  TerminalLogo,
  AndroidApp,
  AndroidCertificate,
  UploadAndroidAppRequest,
  UploadAndroidCertificateRequest,
  SplitConfiguration,
  CreateSplitConfigurationRequest,
  SplitRule,
  BalanceOverview,
  BalanceTransferRequest,
  BalanceTransferResponse,
  PaginatedResponse,
  PayoutSetting,
} from "../adyen-api-types.js";
import { get, post, patch, del } from "../http.js";
import { urls, type AdyenConfig, type Result } from "../types.js";

// ─── Companies ───────────────────────────────────────────────────────────────

export const companies = {
  list(
    query: Record<string, string | number | boolean> = {},
    config: AdyenConfig,
  ): Promise<Result<PaginatedResponse<Company>>> {
    return get(`${urls.management(config)}/companies`, { config, query });
  },
  get(companyId: string, config: AdyenConfig): Promise<Result<Company>> {
    return get(`${urls.management(config)}/companies/${companyId}`, { config });
  },
  listMerchants(
    companyId: string,
    query: Record<string, string | number | boolean> = {},
    config: AdyenConfig,
  ): Promise<Result<PaginatedResponse<Merchant>>> {
    return get(`${urls.management(config)}/companies/${companyId}/merchants`, { config, query });
  },
};

// ─── Merchants ────────────────────────────────────────────────────────────────

export const merchants = {
  list(
    query: Record<string, string | number | boolean> = {},
    config: AdyenConfig,
  ): Promise<Result<PaginatedResponse<Merchant>>> {
    return get(`${urls.management(config)}/merchants`, { config, query });
  },
  get(merchantId: string, config: AdyenConfig): Promise<Result<Merchant>> {
    return get(`${urls.management(config)}/merchants/${merchantId}`, { config });
  },
  create(params: CreateMerchantRequest, config: AdyenConfig): Promise<Result<Merchant>> {
    return post(`${urls.management(config)}/merchants`, params, { config });
  },
  activate(merchantId: string, config: AdyenConfig): Promise<Result<Merchant>> {
    return post(`${urls.management(config)}/merchants/${merchantId}/activate`, {}, { config });
  },
};

// ─── Stores ───────────────────────────────────────────────────────────────────

export const stores = {
  list(
    merchantId: string,
    query: Record<string, string | number | boolean> = {},
    config: AdyenConfig,
  ): Promise<Result<PaginatedResponse<Store>>> {
    return get(`${urls.management(config)}/merchants/${merchantId}/stores`, { config, query });
  },
  listAll(
    query: Record<string, string | number | boolean> = {},
    config: AdyenConfig,
  ): Promise<Result<PaginatedResponse<Store>>> {
    return get(`${urls.management(config)}/stores`, { config, query });
  },
  create(
    merchantId: string,
    params: CreateStoreRequest,
    config: AdyenConfig,
  ): Promise<Result<Store>> {
    return post(`${urls.management(config)}/merchants/${merchantId}/stores`, params, { config });
  },
  get(merchantId: string, storeId: string, config: AdyenConfig): Promise<Result<Store>> {
    return get(`${urls.management(config)}/merchants/${merchantId}/stores/${storeId}`, { config });
  },
  update(
    merchantId: string,
    storeId: string,
    params: Partial<CreateStoreRequest>,
    config: AdyenConfig,
  ): Promise<Result<Store>> {
    return patch(`${urls.management(config)}/merchants/${merchantId}/stores/${storeId}`, params, {
      config,
    });
  },
  getById(storeId: string, config: AdyenConfig): Promise<Result<Store>> {
    return get(`${urls.management(config)}/stores/${storeId}`, { config });
  },
  updateById(
    storeId: string,
    params: Partial<CreateStoreRequest>,
    config: AdyenConfig,
  ): Promise<Result<Store>> {
    return patch(`${urls.management(config)}/stores/${storeId}`, params, { config });
  },
};

// ─── Users ────────────────────────────────────────────────────────────────────

export const users = {
  // Company level
  listCompany(
    companyId: string,
    query: Record<string, string | number | boolean> = {},
    config: AdyenConfig,
  ): Promise<Result<PaginatedResponse<ManagementUser>>> {
    return get(`${urls.management(config)}/companies/${companyId}/users`, { config, query });
  },
  createCompany(
    companyId: string,
    params: CreateUserRequest,
    config: AdyenConfig,
  ): Promise<Result<ManagementUser>> {
    return post(`${urls.management(config)}/companies/${companyId}/users`, params, { config });
  },
  getCompany(
    companyId: string,
    userId: string,
    config: AdyenConfig,
  ): Promise<Result<ManagementUser>> {
    return get(`${urls.management(config)}/companies/${companyId}/users/${userId}`, { config });
  },
  updateCompany(
    companyId: string,
    userId: string,
    params: Partial<CreateUserRequest>,
    config: AdyenConfig,
  ): Promise<Result<ManagementUser>> {
    return patch(`${urls.management(config)}/companies/${companyId}/users/${userId}`, params, {
      config,
    });
  },
  // Merchant level
  listMerchant(
    merchantId: string,
    query: Record<string, string | number | boolean> = {},
    config: AdyenConfig,
  ): Promise<Result<PaginatedResponse<ManagementUser>>> {
    return get(`${urls.management(config)}/merchants/${merchantId}/users`, { config, query });
  },
  createMerchant(
    merchantId: string,
    params: CreateUserRequest,
    config: AdyenConfig,
  ): Promise<Result<ManagementUser>> {
    return post(`${urls.management(config)}/merchants/${merchantId}/users`, params, { config });
  },
  getMerchant(
    merchantId: string,
    userId: string,
    config: AdyenConfig,
  ): Promise<Result<ManagementUser>> {
    return get(`${urls.management(config)}/merchants/${merchantId}/users/${userId}`, { config });
  },
  updateMerchant(
    merchantId: string,
    userId: string,
    params: Partial<CreateUserRequest>,
    config: AdyenConfig,
  ): Promise<Result<ManagementUser>> {
    return patch(`${urls.management(config)}/merchants/${merchantId}/users/${userId}`, params, {
      config,
    });
  },
};

// ─── API Credentials ─────────────────────────────────────────────────────────

export const apiCredentials = {
  getMe(config: AdyenConfig): Promise<Result<ApiCredential>> {
    return get(`${urls.management(config)}/me`, { config });
  },
  getMyOrigins(config: AdyenConfig): Promise<Result<PaginatedResponse<AllowedOrigin>>> {
    return get(`${urls.management(config)}/me/allowedOrigins`, { config });
  },
  addMyOrigin(
    params: AddAllowedOriginRequest,
    config: AdyenConfig,
  ): Promise<Result<AllowedOrigin>> {
    return post(`${urls.management(config)}/me/allowedOrigins`, params, { config });
  },
  getMyOrigin(originId: string, config: AdyenConfig): Promise<Result<AllowedOrigin>> {
    return get(`${urls.management(config)}/me/allowedOrigins/${originId}`, { config });
  },
  deleteMyOrigin(originId: string, config: AdyenConfig): Promise<Result<null>> {
    return del(`${urls.management(config)}/me/allowedOrigins/${originId}`, { config });
  },
  generateMyClientKey(config: AdyenConfig): Promise<Result<GenerateClientKeyResponse>> {
    return post(`${urls.management(config)}/me/generateClientKey`, {}, { config });
  },
  // Company level
  listCompany(
    companyId: string,
    config: AdyenConfig,
  ): Promise<Result<PaginatedResponse<ApiCredential>>> {
    return get(`${urls.management(config)}/companies/${companyId}/apiCredentials`, { config });
  },
  createCompany(
    companyId: string,
    params: CreateApiCredentialRequest,
    config: AdyenConfig,
  ): Promise<Result<ApiCredential>> {
    return post(`${urls.management(config)}/companies/${companyId}/apiCredentials`, params, {
      config,
    });
  },
  getCompany(
    companyId: string,
    credentialId: string,
    config: AdyenConfig,
  ): Promise<Result<ApiCredential>> {
    return get(`${urls.management(config)}/companies/${companyId}/apiCredentials/${credentialId}`, {
      config,
    });
  },
  updateCompany(
    companyId: string,
    credentialId: string,
    params: Partial<CreateApiCredentialRequest>,
    config: AdyenConfig,
  ): Promise<Result<ApiCredential>> {
    return patch(
      `${urls.management(config)}/companies/${companyId}/apiCredentials/${credentialId}`,
      params,
      { config },
    );
  },
  generateCompanyApiKey(
    companyId: string,
    credentialId: string,
    config: AdyenConfig,
  ): Promise<Result<{ apiKey: string }>> {
    return post(
      `${urls.management(config)}/companies/${companyId}/apiCredentials/${credentialId}/generateApiKey`,
      {},
      { config },
    );
  },
  generateCompanyClientKey(
    companyId: string,
    credentialId: string,
    config: AdyenConfig,
  ): Promise<Result<GenerateClientKeyResponse>> {
    return post(
      `${urls.management(config)}/companies/${companyId}/apiCredentials/${credentialId}/generateClientKey`,
      {},
      { config },
    );
  },
  // Merchant level
  listMerchant(
    merchantId: string,
    config: AdyenConfig,
  ): Promise<Result<PaginatedResponse<ApiCredential>>> {
    return get(`${urls.management(config)}/merchants/${merchantId}/apiCredentials`, { config });
  },
  createMerchant(
    merchantId: string,
    params: CreateApiCredentialRequest,
    config: AdyenConfig,
  ): Promise<Result<ApiCredential>> {
    return post(`${urls.management(config)}/merchants/${merchantId}/apiCredentials`, params, {
      config,
    });
  },
  getMerchant(
    merchantId: string,
    credentialId: string,
    config: AdyenConfig,
  ): Promise<Result<ApiCredential>> {
    return get(
      `${urls.management(config)}/merchants/${merchantId}/apiCredentials/${credentialId}`,
      { config },
    );
  },
  updateMerchant(
    merchantId: string,
    credentialId: string,
    params: Partial<CreateApiCredentialRequest>,
    config: AdyenConfig,
  ): Promise<Result<ApiCredential>> {
    return patch(
      `${urls.management(config)}/merchants/${merchantId}/apiCredentials/${credentialId}`,
      params,
      { config },
    );
  },
  generateMerchantApiKey(
    merchantId: string,
    credentialId: string,
    config: AdyenConfig,
  ): Promise<Result<{ apiKey: string }>> {
    return post(
      `${urls.management(config)}/merchants/${merchantId}/apiCredentials/${credentialId}/generateApiKey`,
      {},
      { config },
    );
  },
  generateMerchantClientKey(
    merchantId: string,
    credentialId: string,
    config: AdyenConfig,
  ): Promise<Result<GenerateClientKeyResponse>> {
    return post(
      `${urls.management(config)}/merchants/${merchantId}/apiCredentials/${credentialId}/generateClientKey`,
      {},
      { config },
    );
  },
  // Company allowed origins
  listCompanyOrigins(
    companyId: string,
    credentialId: string,
    config: AdyenConfig,
  ): Promise<Result<PaginatedResponse<AllowedOrigin>>> {
    return get(
      `${urls.management(config)}/companies/${companyId}/apiCredentials/${credentialId}/allowedOrigins`,
      { config },
    );
  },
  createCompanyOrigin(
    companyId: string,
    credentialId: string,
    params: AddAllowedOriginRequest,
    config: AdyenConfig,
  ): Promise<Result<AllowedOrigin>> {
    return post(
      `${urls.management(config)}/companies/${companyId}/apiCredentials/${credentialId}/allowedOrigins`,
      params,
      { config },
    );
  },
  getCompanyOrigin(
    companyId: string,
    credentialId: string,
    originId: string,
    config: AdyenConfig,
  ): Promise<Result<AllowedOrigin>> {
    return get(
      `${urls.management(config)}/companies/${companyId}/apiCredentials/${credentialId}/allowedOrigins/${originId}`,
      { config },
    );
  },
  deleteCompanyOrigin(
    companyId: string,
    credentialId: string,
    originId: string,
    config: AdyenConfig,
  ): Promise<Result<null>> {
    return del(
      `${urls.management(config)}/companies/${companyId}/apiCredentials/${credentialId}/allowedOrigins/${originId}`,
      { config },
    );
  },
  // Merchant allowed origins
  listMerchantOrigins(
    merchantId: string,
    credentialId: string,
    config: AdyenConfig,
  ): Promise<Result<PaginatedResponse<AllowedOrigin>>> {
    return get(
      `${urls.management(config)}/merchants/${merchantId}/apiCredentials/${credentialId}/allowedOrigins`,
      { config },
    );
  },
  createMerchantOrigin(
    merchantId: string,
    credentialId: string,
    params: AddAllowedOriginRequest,
    config: AdyenConfig,
  ): Promise<Result<AllowedOrigin>> {
    return post(
      `${urls.management(config)}/merchants/${merchantId}/apiCredentials/${credentialId}/allowedOrigins`,
      params,
      { config },
    );
  },
  getMerchantOrigin(
    merchantId: string,
    credentialId: string,
    originId: string,
    config: AdyenConfig,
  ): Promise<Result<AllowedOrigin>> {
    return get(
      `${urls.management(config)}/merchants/${merchantId}/apiCredentials/${credentialId}/allowedOrigins/${originId}`,
      { config },
    );
  },
  deleteMerchantOrigin(
    merchantId: string,
    credentialId: string,
    originId: string,
    config: AdyenConfig,
  ): Promise<Result<null>> {
    return del(
      `${urls.management(config)}/merchants/${merchantId}/apiCredentials/${credentialId}/allowedOrigins/${originId}`,
      { config },
    );
  },
};

// ─── Payout Settings ─────────────────────────────────────────────────────────

export const payoutSettings = {
  add(
    merchantId: string,
    params: {
      transferInstrumentId: string;
      active?: boolean;
      enabled?: boolean;
      priority?: string;
    },
    config: AdyenConfig,
  ): Promise<Result<PayoutSetting>> {
    return post(`${urls.management(config)}/merchants/${merchantId}/payoutSettings`, params, {
      config,
    });
  },
  list(merchantId: string, config: AdyenConfig): Promise<Result<PaginatedResponse<PayoutSetting>>> {
    return get(`${urls.management(config)}/merchants/${merchantId}/payoutSettings`, { config });
  },
  get(merchantId: string, settingId: string, config: AdyenConfig): Promise<Result<PayoutSetting>> {
    return get(`${urls.management(config)}/merchants/${merchantId}/payoutSettings/${settingId}`, {
      config,
    });
  },
  update(
    merchantId: string,
    settingId: string,
    params: { active?: boolean; enabled?: boolean; priority?: string },
    config: AdyenConfig,
  ): Promise<Result<PayoutSetting>> {
    return patch(
      `${urls.management(config)}/merchants/${merchantId}/payoutSettings/${settingId}`,
      params,
      { config },
    );
  },
  delete(merchantId: string, settingId: string, config: AdyenConfig): Promise<Result<null>> {
    return del(`${urls.management(config)}/merchants/${merchantId}/payoutSettings/${settingId}`, {
      config,
    });
  },
};

// ─── Webhooks ─────────────────────────────────────────────────────────────────

export const webhooksManagement = {
  // Company
  createCompany(
    companyId: string,
    params: CreateWebhookRequest,
    config: AdyenConfig,
  ): Promise<Result<WebhookSettings>> {
    return post(`${urls.management(config)}/companies/${companyId}/webhooks`, params, { config });
  },
  listCompany(
    companyId: string,
    config: AdyenConfig,
  ): Promise<Result<PaginatedResponse<WebhookSettings>>> {
    return get(`${urls.management(config)}/companies/${companyId}/webhooks`, { config });
  },
  getCompany(
    companyId: string,
    webhookId: string,
    config: AdyenConfig,
  ): Promise<Result<WebhookSettings>> {
    return get(`${urls.management(config)}/companies/${companyId}/webhooks/${webhookId}`, {
      config,
    });
  },
  updateCompany(
    companyId: string,
    webhookId: string,
    params: Partial<CreateWebhookRequest>,
    config: AdyenConfig,
  ): Promise<Result<WebhookSettings>> {
    return patch(
      `${urls.management(config)}/companies/${companyId}/webhooks/${webhookId}`,
      params,
      { config },
    );
  },
  deleteCompany(companyId: string, webhookId: string, config: AdyenConfig): Promise<Result<null>> {
    return del(`${urls.management(config)}/companies/${companyId}/webhooks/${webhookId}`, {
      config,
    });
  },
  generateCompanyHmac(
    companyId: string,
    webhookId: string,
    config: AdyenConfig,
  ): Promise<Result<WebhookKey>> {
    return post(
      `${urls.management(config)}/companies/${companyId}/webhooks/${webhookId}/generateHmac`,
      {},
      { config },
    );
  },
  testCompany(
    companyId: string,
    webhookId: string,
    params: { types?: readonly string[]; merchantIds?: readonly string[] },
    config: AdyenConfig,
  ): Promise<Result<TestWebhookResponse>> {
    return post(
      `${urls.management(config)}/companies/${companyId}/webhooks/${webhookId}/test`,
      params,
      { config },
    );
  },
  // Merchant
  createMerchant(
    merchantId: string,
    params: CreateWebhookRequest,
    config: AdyenConfig,
  ): Promise<Result<WebhookSettings>> {
    return post(`${urls.management(config)}/merchants/${merchantId}/webhooks`, params, { config });
  },
  listMerchant(
    merchantId: string,
    config: AdyenConfig,
  ): Promise<Result<PaginatedResponse<WebhookSettings>>> {
    return get(`${urls.management(config)}/merchants/${merchantId}/webhooks`, { config });
  },
  getMerchant(
    merchantId: string,
    webhookId: string,
    config: AdyenConfig,
  ): Promise<Result<WebhookSettings>> {
    return get(`${urls.management(config)}/merchants/${merchantId}/webhooks/${webhookId}`, {
      config,
    });
  },
  updateMerchant(
    merchantId: string,
    webhookId: string,
    params: Partial<CreateWebhookRequest>,
    config: AdyenConfig,
  ): Promise<Result<WebhookSettings>> {
    return patch(
      `${urls.management(config)}/merchants/${merchantId}/webhooks/${webhookId}`,
      params,
      { config },
    );
  },
  deleteMerchant(
    merchantId: string,
    webhookId: string,
    config: AdyenConfig,
  ): Promise<Result<null>> {
    return del(`${urls.management(config)}/merchants/${merchantId}/webhooks/${webhookId}`, {
      config,
    });
  },
  generateMerchantHmac(
    merchantId: string,
    webhookId: string,
    config: AdyenConfig,
  ): Promise<Result<WebhookKey>> {
    return post(
      `${urls.management(config)}/merchants/${merchantId}/webhooks/${webhookId}/generateHmac`,
      {},
      { config },
    );
  },
  testMerchant(
    merchantId: string,
    webhookId: string,
    params: { types?: readonly string[] },
    config: AdyenConfig,
  ): Promise<Result<TestWebhookResponse>> {
    return post(
      `${urls.management(config)}/merchants/${merchantId}/webhooks/${webhookId}/test`,
      params,
      { config },
    );
  },
};

// ─── Payment Methods ──────────────────────────────────────────────────────────

export const paymentMethods = {
  request(
    merchantId: string,
    params: AddPaymentMethodRequest,
    config: AdyenConfig,
  ): Promise<Result<PaymentMethodSettings>> {
    return post(
      `${urls.management(config)}/merchants/${merchantId}/paymentMethodSettings`,
      params,
      { config },
    );
  },
  list(
    merchantId: string,
    config: AdyenConfig,
  ): Promise<Result<PaginatedResponse<PaymentMethodSettings>>> {
    return get(`${urls.management(config)}/merchants/${merchantId}/paymentMethodSettings`, {
      config,
    });
  },
  get(
    merchantId: string,
    methodId: string,
    config: AdyenConfig,
  ): Promise<Result<PaymentMethodSettings>> {
    return get(
      `${urls.management(config)}/merchants/${merchantId}/paymentMethodSettings/${methodId}`,
      { config },
    );
  },
  update(
    merchantId: string,
    methodId: string,
    params: UpdatePaymentMethodRequest,
    config: AdyenConfig,
  ): Promise<Result<PaymentMethodSettings>> {
    return patch(
      `${urls.management(config)}/merchants/${merchantId}/paymentMethodSettings/${methodId}`,
      params,
      { config },
    );
  },
  addApplePayDomain(
    merchantId: string,
    methodId: string,
    params: { domain: string },
    config: AdyenConfig,
  ): Promise<Result<PaymentMethodSettings>> {
    return post(
      `${urls.management(config)}/merchants/${merchantId}/paymentMethodSettings/${methodId}/addApplePayDomains`,
      params,
      { config },
    );
  },
  getApplePayDomains(
    merchantId: string,
    methodId: string,
    config: AdyenConfig,
  ): Promise<Result<{ data?: readonly string[] }>> {
    return get(
      `${urls.management(config)}/merchants/${merchantId}/paymentMethodSettings/${methodId}/getApplePayDomains`,
      { config },
    );
  },
};

// ─── Terminals ────────────────────────────────────────────────────────────────

export const terminals = {
  list(
    query: Record<string, string | number | boolean> = {},
    config: AdyenConfig,
  ): Promise<Result<PaginatedResponse<Terminal>>> {
    return get(`${urls.management(config)}/terminals`, { config, query });
  },
  reassign(
    terminalId: string,
    params: ReassignTerminalRequest,
    config: AdyenConfig,
  ): Promise<Result<Terminal>> {
    return post(`${urls.management(config)}/terminals/${terminalId}/reassign`, params, { config });
  },
  listCompanyActions(
    companyId: string,
    query: Record<string, string | number | boolean> = {},
    config: AdyenConfig,
  ): Promise<Result<PaginatedResponse<TerminalAction>>> {
    return get(`${urls.management(config)}/companies/${companyId}/terminalActions`, {
      config,
      query,
    });
  },
  getCompanyAction(
    companyId: string,
    actionId: string,
    config: AdyenConfig,
  ): Promise<Result<TerminalAction>> {
    return get(`${urls.management(config)}/companies/${companyId}/terminalActions/${actionId}`, {
      config,
    });
  },
  scheduleAction(
    params: ScheduleTerminalActionRequest,
    config: AdyenConfig,
  ): Promise<Result<ScheduleTerminalActionResponse>> {
    return post(`${urls.management(config)}/terminals/scheduleActions`, params, { config });
  },
};

// ─── Terminal Orders ──────────────────────────────────────────────────────────

interface TerminalOrdersApi {
  listModels: () => Promise<Result<PaginatedResponse<{ description?: string; id?: string }>>>;
  listProducts: (
    query?: Record<string, string | number | boolean>,
  ) => Promise<Result<PaginatedResponse<{ description?: string; id?: string; name?: string }>>>;
  listBillingEntities: () => Promise<Result<PaginatedResponse<{ id?: string; name?: string }>>>;
  listShippingLocations: () => Promise<
    Result<PaginatedResponse<{ address?: Record<string, string>; id?: string; name?: string }>>
  >;
  createShippingLocation: (params: {
    address: Record<string, string>;
    name: string;
  }) => Promise<Result<{ id?: string; name?: string }>>;
  create: (params: CreateTerminalOrderRequest) => Promise<Result<TerminalOrder>>;
  list: (
    query?: Record<string, string | number | boolean>,
  ) => Promise<Result<PaginatedResponse<TerminalOrder>>>;
  get: (orderId: string) => Promise<Result<TerminalOrder>>;
  update: (
    orderId: string,
    params: Partial<CreateTerminalOrderRequest>,
  ) => Promise<Result<TerminalOrder>>;
  cancel: (orderId: string) => Promise<Result<TerminalOrder>>;
}

function terminalOrders(
  scope: "companies" | "merchants",
  id: string,
  config: AdyenConfig,
): TerminalOrdersApi {
  const base = `${urls.management(config)}/${scope}/${id}`;
  return {
    listModels: () => get(`${base}/terminalModels`, { config }),
    listProducts: (query: Record<string, string | number | boolean> = {}) =>
      get(`${base}/terminalProducts`, { config, query }),
    listBillingEntities: () => get(`${base}/billingEntities`, { config }),
    listShippingLocations: () => get(`${base}/shippingLocations`, { config }),
    createShippingLocation: (params) => post(`${base}/shippingLocations`, params, { config }),
    create: (params) => post(`${base}/terminalOrders`, params, { config }),
    list: (query: Record<string, string | number | boolean> = {}) =>
      get(`${base}/terminalOrders`, { config, query }),
    get: (orderId: string) => get(`${base}/terminalOrders/${orderId}`, { config }),
    update: (orderId: string, params) =>
      patch(`${base}/terminalOrders/${orderId}`, params, { config }),
    cancel: (orderId: string) => post(`${base}/terminalOrders/${orderId}/cancel`, {}, { config }),
  };
}

export const terminalOrdersCompany = (
  companyId: string,
  config: AdyenConfig,
): ReturnType<typeof terminalOrders> => terminalOrders("companies", companyId, config);

export const terminalOrdersMerchant = (
  merchantId: string,
  config: AdyenConfig,
): ReturnType<typeof terminalOrders> => terminalOrders("merchants", merchantId, config);

// ─── Terminal Settings ────────────────────────────────────────────────────────

export const terminalSettings = {
  // Company level
  getCompanySettings(companyId: string, config: AdyenConfig): Promise<Result<TerminalSettings>> {
    return get(`${urls.management(config)}/companies/${companyId}/terminalSettings`, { config });
  },
  updateCompanySettings(
    companyId: string,
    params: Partial<TerminalSettings>,
    config: AdyenConfig,
  ): Promise<Result<TerminalSettings>> {
    return patch(`${urls.management(config)}/companies/${companyId}/terminalSettings`, params, {
      config,
    });
  },
  getCompanyLogo(companyId: string, config: AdyenConfig): Promise<Result<TerminalLogo>> {
    return get(`${urls.management(config)}/companies/${companyId}/terminalLogos`, { config });
  },
  updateCompanyLogo(
    companyId: string,
    params: TerminalLogo,
    config: AdyenConfig,
  ): Promise<Result<TerminalLogo>> {
    return patch(`${urls.management(config)}/companies/${companyId}/terminalLogos`, params, {
      config,
    });
  },
  // Merchant level
  getMerchantSettings(merchantId: string, config: AdyenConfig): Promise<Result<TerminalSettings>> {
    return get(`${urls.management(config)}/merchants/${merchantId}/terminalSettings`, { config });
  },
  updateMerchantSettings(
    merchantId: string,
    params: Partial<TerminalSettings>,
    config: AdyenConfig,
  ): Promise<Result<TerminalSettings>> {
    return patch(`${urls.management(config)}/merchants/${merchantId}/terminalSettings`, params, {
      config,
    });
  },
  getMerchantLogo(merchantId: string, config: AdyenConfig): Promise<Result<TerminalLogo>> {
    return get(`${urls.management(config)}/merchants/${merchantId}/terminalLogos`, { config });
  },
  updateMerchantLogo(
    merchantId: string,
    params: TerminalLogo,
    config: AdyenConfig,
  ): Promise<Result<TerminalLogo>> {
    return patch(`${urls.management(config)}/merchants/${merchantId}/terminalLogos`, params, {
      config,
    });
  },
  // Store level (merchant + store ref path)
  getStoreSettings(
    merchantId: string,
    storeRef: string,
    config: AdyenConfig,
  ): Promise<Result<TerminalSettings>> {
    return get(
      `${urls.management(config)}/merchants/${merchantId}/stores/${storeRef}/terminalSettings`,
      { config },
    );
  },
  updateStoreSettings(
    merchantId: string,
    storeRef: string,
    params: Partial<TerminalSettings>,
    config: AdyenConfig,
  ): Promise<Result<TerminalSettings>> {
    return patch(
      `${urls.management(config)}/merchants/${merchantId}/stores/${storeRef}/terminalSettings`,
      params,
      { config },
    );
  },
  getStoreLogo(
    merchantId: string,
    storeRef: string,
    config: AdyenConfig,
  ): Promise<Result<TerminalLogo>> {
    return get(
      `${urls.management(config)}/merchants/${merchantId}/stores/${storeRef}/terminalLogos`,
      { config },
    );
  },
  updateStoreLogo(
    merchantId: string,
    storeRef: string,
    params: TerminalLogo,
    config: AdyenConfig,
  ): Promise<Result<TerminalLogo>> {
    return patch(
      `${urls.management(config)}/merchants/${merchantId}/stores/${storeRef}/terminalLogos`,
      params,
      { config },
    );
  },
  // Store level (store ID only path)
  getStoreSettingsById(storeId: string, config: AdyenConfig): Promise<Result<TerminalSettings>> {
    return get(`${urls.management(config)}/stores/${storeId}/terminalSettings`, { config });
  },
  updateStoreSettingsById(
    storeId: string,
    params: Partial<TerminalSettings>,
    config: AdyenConfig,
  ): Promise<Result<TerminalSettings>> {
    return patch(`${urls.management(config)}/stores/${storeId}/terminalSettings`, params, {
      config,
    });
  },
  getStoreLogoById(storeId: string, config: AdyenConfig): Promise<Result<TerminalLogo>> {
    return get(`${urls.management(config)}/stores/${storeId}/terminalLogos`, { config });
  },
  updateStoreLogoById(
    storeId: string,
    params: TerminalLogo,
    config: AdyenConfig,
  ): Promise<Result<TerminalLogo>> {
    return patch(`${urls.management(config)}/stores/${storeId}/terminalLogos`, params, { config });
  },
  // Terminal level
  getTerminalSettings(terminalId: string, config: AdyenConfig): Promise<Result<TerminalSettings>> {
    return get(`${urls.management(config)}/terminals/${terminalId}/terminalSettings`, { config });
  },
  updateTerminalSettings(
    terminalId: string,
    params: Partial<TerminalSettings>,
    config: AdyenConfig,
  ): Promise<Result<TerminalSettings>> {
    return patch(`${urls.management(config)}/terminals/${terminalId}/terminalSettings`, params, {
      config,
    });
  },
  getTerminalLogo(terminalId: string, config: AdyenConfig): Promise<Result<TerminalLogo>> {
    return get(`${urls.management(config)}/terminals/${terminalId}/terminalLogos`, { config });
  },
  updateTerminalLogo(
    terminalId: string,
    params: TerminalLogo,
    config: AdyenConfig,
  ): Promise<Result<TerminalLogo>> {
    return patch(`${urls.management(config)}/terminals/${terminalId}/terminalLogos`, params, {
      config,
    });
  },
};

// ─── Android Files ────────────────────────────────────────────────────────────

export const androidFiles = {
  listApps(companyId: string, config: AdyenConfig): Promise<Result<PaginatedResponse<AndroidApp>>> {
    return get(`${urls.management(config)}/companies/${companyId}/androidApps`, { config });
  },
  getApp(companyId: string, appId: string, config: AdyenConfig): Promise<Result<AndroidApp>> {
    return get(`${urls.management(config)}/companies/${companyId}/androidApps/${appId}`, {
      config,
    });
  },
  uploadApp(
    companyId: string,
    params: UploadAndroidAppRequest,
    config: AdyenConfig,
  ): Promise<Result<AndroidApp>> {
    return post(`${urls.management(config)}/companies/${companyId}/androidApps`, params, {
      config,
    });
  },
  reprocessApp(
    companyId: string,
    appId: string,
    params: Partial<UploadAndroidAppRequest>,
    config: AdyenConfig,
  ): Promise<Result<AndroidApp>> {
    return patch(`${urls.management(config)}/companies/${companyId}/androidApps/${appId}`, params, {
      config,
    });
  },
  listCertificates(
    companyId: string,
    config: AdyenConfig,
  ): Promise<Result<PaginatedResponse<AndroidCertificate>>> {
    return get(`${urls.management(config)}/companies/${companyId}/androidCertificates`, { config });
  },
  uploadCertificate(
    companyId: string,
    params: UploadAndroidCertificateRequest,
    config: AdyenConfig,
  ): Promise<Result<AndroidCertificate>> {
    return post(`${urls.management(config)}/companies/${companyId}/androidCertificates`, params, {
      config,
    });
  },
};

// ─── Split Configurations ─────────────────────────────────────────────────────

export const splitConfigurations = {
  create(
    merchantId: string,
    params: CreateSplitConfigurationRequest,
    config: AdyenConfig,
  ): Promise<Result<SplitConfiguration>> {
    return post(`${urls.management(config)}/merchants/${merchantId}/splitConfigurations`, params, {
      config,
    });
  },
  list(
    merchantId: string,
    config: AdyenConfig,
  ): Promise<Result<PaginatedResponse<SplitConfiguration>>> {
    return get(`${urls.management(config)}/merchants/${merchantId}/splitConfigurations`, {
      config,
    });
  },
  get(
    merchantId: string,
    configId: string,
    config: AdyenConfig,
  ): Promise<Result<SplitConfiguration>> {
    return get(
      `${urls.management(config)}/merchants/${merchantId}/splitConfigurations/${configId}`,
      { config },
    );
  },
  update(
    merchantId: string,
    configId: string,
    params: Partial<CreateSplitConfigurationRequest>,
    config: AdyenConfig,
  ): Promise<Result<SplitConfiguration>> {
    return patch(
      `${urls.management(config)}/merchants/${merchantId}/splitConfigurations/${configId}`,
      params,
      { config },
    );
  },
  delete(merchantId: string, configId: string, config: AdyenConfig): Promise<Result<null>> {
    return del(
      `${urls.management(config)}/merchants/${merchantId}/splitConfigurations/${configId}`,
      { config },
    );
  },
  createRule(
    merchantId: string,
    configId: string,
    params: Omit<SplitRule, "id">,
    config: AdyenConfig,
  ): Promise<Result<SplitConfiguration>> {
    return post(
      `${urls.management(config)}/merchants/${merchantId}/splitConfigurations/${configId}`,
      params,
      { config },
    );
  },
  updateRule(
    merchantId: string,
    configId: string,
    ruleId: string,
    params: Partial<Omit<SplitRule, "id">>,
    config: AdyenConfig,
  ): Promise<Result<SplitRule>> {
    return patch(
      `${urls.management(config)}/merchants/${merchantId}/splitConfigurations/${configId}/rules/${ruleId}`,
      params,
      { config },
    );
  },
  deleteRule(
    merchantId: string,
    configId: string,
    ruleId: string,
    config: AdyenConfig,
  ): Promise<Result<null>> {
    return del(
      `${urls.management(config)}/merchants/${merchantId}/splitConfigurations/${configId}/rules/${ruleId}`,
      { config },
    );
  },
};

// ─── Balance Control ──────────────────────────────────────────────────────────

function balanceControlBase(env: "test" | "live"): string {
  return env === "live"
    ? "https://balancecontrol-live.adyen.com/v2"
    : "https://balancecontrol-test.adyen.com/v2";
}

export const balanceControl = {
  companyBalances(companyCode: string, config: AdyenConfig): Promise<Result<BalanceOverview>> {
    return get(
      `${balanceControlBase(config.environment)}/balanceOverview/companies/${companyCode}/balances`,
      { config },
    );
  },
  merchantBalances(merchantCode: string, config: AdyenConfig): Promise<Result<BalanceOverview>> {
    return get(
      `${balanceControlBase(config.environment)}/balanceOverview/merchants/${merchantCode}/balances`,
      { config },
    );
  },
  transfer(
    params: BalanceTransferRequest,
    config: AdyenConfig,
  ): Promise<Result<BalanceTransferResponse>> {
    return post(`${balanceControlBase(config.environment)}/balanceTransfers`, params, { config });
  },
};
