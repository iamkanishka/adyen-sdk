import type {
  CreateSessionRequest,
  SessionResponse,
  ListPaymentMethodsRequest,
  ListPaymentMethodsResponse,
  CreatePaymentRequest,
  PaymentResponse,
  SubmitDetailsRequest,
  CardDetailsRequest,
  CardDetailsResponse,
  ModificationRequest,
  ModificationResponse,
  CreatePaymentLinkRequest,
  PaymentLinkResponse,
  UpdatePaymentLinkRequest,
  ListStoredPaymentMethodsResponse,
  StoredPaymentMethodResponse,
  CreateTokenRequest,
  GetBalanceRequest,
  GetBalanceResponse,
  CreateOrderRequest,
  CreateOrderResponse,
  CancelOrderRequest,
  CancelOrderResponse,
  DonationCampaignRequest,
  ListDonationCampaignsResponse,
  CreateDonationRequest,
  DonationResponse,
  OriginKeysRequest,
  OriginKeysResponse,
  ApplePaySessionRequest,
  ApplePaySessionResponse,
  UpdatePayPalOrderRequest,
  UpdatePayPalOrderResponse,
  ValidateShopperIdRequest,
  ValidateShopperIdResponse,
} from "../adyen-api-types.js";
import { get, post, patch, del } from "../http.js";
import { urls, type AdyenConfig, type Result } from "../types.js";

// ─── Sessions ────────────────────────────────────────────────────────────────

export type { CreateSessionRequest as CreateSessionParams, SessionResponse };

export const sessions = {
  /** Create a payment session (Drop-in / Components flow). */
  create(params: CreateSessionRequest, config: AdyenConfig): Promise<Result<SessionResponse>> {
    return post(`${urls.checkout(config)}/sessions`, params, { config });
  },

  /** Get the result of a payment session. */
  get(
    sessionId: string,
    sessionResult: string | undefined,
    config: AdyenConfig,
  ): Promise<Result<SessionResponse>> {
    return get(`${urls.checkout(config)}/sessions/${sessionId}`, {
      config,
      ...(sessionResult ? { query: { sessionResult } } : {}),
    });
  },
};

// ─── Payments ────────────────────────────────────────────────────────────────

export type {
  ListPaymentMethodsRequest as ListPaymentMethodsParams,
  CreatePaymentRequest as CreatePaymentParams,
  PaymentResponse,
};

export const payments = {
  /** Get available payment methods. */
  listMethods(
    params: ListPaymentMethodsRequest,
    config: AdyenConfig,
  ): Promise<Result<ListPaymentMethodsResponse>> {
    return post(`${urls.checkout(config)}/paymentMethods`, params, { config });
  },

  /** Start a payment transaction. */
  create(
    params: CreatePaymentRequest,
    config: AdyenConfig,
    idempotencyKey?: string,
  ): Promise<Result<PaymentResponse>> {
    return post(`${urls.checkout(config)}/payments`, params, {
      config,
      ...(idempotencyKey ? { idempotencyKey } : {}),
    });
  },

  /** Submit additional details (e.g. after 3DS redirect). */
  submitDetails(
    params: SubmitDetailsRequest,
    config: AdyenConfig,
  ): Promise<Result<PaymentResponse>> {
    return post(`${urls.checkout(config)}/payments/details`, params, { config });
  },

  /** Get brands and details for a card BIN. */
  getCardDetails(
    params: CardDetailsRequest,
    config: AdyenConfig,
  ): Promise<Result<CardDetailsResponse>> {
    return post(`${urls.checkout(config)}/cardDetails`, params, { config });
  },
};

// ─── Modifications ───────────────────────────────────────────────────────────

export type { ModificationRequest as ModificationParams };

export const modifications = {
  /** Capture an authorised payment. */
  capture(
    pspReference: string,
    params: ModificationRequest,
    config: AdyenConfig,
    idempotencyKey?: string,
  ): Promise<Result<ModificationResponse>> {
    return post(`${urls.checkout(config)}/payments/${pspReference}/captures`, params, {
      config,
      ...(idempotencyKey ? { idempotencyKey } : {}),
    });
  },

  /** Cancel by PSP reference. */
  cancel(
    pspReference: string,
    params: ModificationRequest,
    config: AdyenConfig,
    idempotencyKey?: string,
  ): Promise<Result<ModificationResponse>> {
    return post(`${urls.checkout(config)}/payments/${pspReference}/cancels`, params, {
      config,
      ...(idempotencyKey ? { idempotencyKey } : {}),
    });
  },

  /** Cancel using your own merchant reference (no PSP ref needed). */
  cancelByReference(
    params: ModificationRequest & { reference: string },
    config: AdyenConfig,
    idempotencyKey?: string,
  ): Promise<Result<ModificationResponse>> {
    return post(`${urls.checkout(config)}/cancels`, params, {
      config,
      ...(idempotencyKey ? { idempotencyKey } : {}),
    });
  },

  /** Refund a captured payment. */
  refund(
    pspReference: string,
    params: ModificationRequest,
    config: AdyenConfig,
    idempotencyKey?: string,
  ): Promise<Result<ModificationResponse>> {
    return post(`${urls.checkout(config)}/payments/${pspReference}/refunds`, params, {
      config,
      ...(idempotencyKey ? { idempotencyKey } : {}),
    });
  },

  /** Reverse a payment — refund if captured, cancel otherwise. */
  reverse(
    pspReference: string,
    params: ModificationRequest,
    config: AdyenConfig,
    idempotencyKey?: string,
  ): Promise<Result<ModificationResponse>> {
    return post(`${urls.checkout(config)}/payments/${pspReference}/reversals`, params, {
      config,
      ...(idempotencyKey ? { idempotencyKey } : {}),
    });
  },

  /** Update the authorised amount. */
  updateAmount(
    pspReference: string,
    params: ModificationRequest,
    config: AdyenConfig,
    idempotencyKey?: string,
  ): Promise<Result<ModificationResponse>> {
    return post(`${urls.checkout(config)}/payments/${pspReference}/amountUpdates`, params, {
      config,
      ...(idempotencyKey ? { idempotencyKey } : {}),
    });
  },
};

// ─── Payment Links ───────────────────────────────────────────────────────────

export type { CreatePaymentLinkRequest as CreatePaymentLinkParams };

export const paymentLinks = {
  /** Create a payment link. */
  create(
    params: CreatePaymentLinkRequest,
    config: AdyenConfig,
  ): Promise<Result<PaymentLinkResponse>> {
    return post(`${urls.checkout(config)}/paymentLinks`, params, { config });
  },

  /** Get a payment link by ID. */
  get(linkId: string, config: AdyenConfig): Promise<Result<PaymentLinkResponse>> {
    return get(`${urls.checkout(config)}/paymentLinks/${linkId}`, { config });
  },

  /** Update a payment link status (e.g. expire it). */
  update(
    linkId: string,
    params: UpdatePaymentLinkRequest,
    config: AdyenConfig,
  ): Promise<Result<PaymentLinkResponse>> {
    return patch(`${urls.checkout(config)}/paymentLinks/${linkId}`, params, { config });
  },
};

// ─── Recurring / Tokens ───────────────────────────────────────────────────────

export const recurring = {
  /** Forward stored payment details. */
  forward(params: CreatePaymentRequest, config: AdyenConfig): Promise<Result<PaymentResponse>> {
    return post(`${urls.checkout(config)}/forward`, params, { config });
  },

  /** List stored payment tokens for a shopper. */
  listTokens(
    query: Record<string, string | number | boolean>,
    config: AdyenConfig,
  ): Promise<Result<ListStoredPaymentMethodsResponse>> {
    return get(`${urls.checkout(config)}/storedPaymentMethods`, { config, query });
  },

  /** Create a token to store payment details. */
  createToken(
    params: CreateTokenRequest,
    config: AdyenConfig,
  ): Promise<Result<StoredPaymentMethodResponse>> {
    return post(`${urls.checkout(config)}/storedPaymentMethods`, params, { config });
  },

  /** Delete a stored payment token. */
  deleteToken(storedPaymentMethodId: string, config: AdyenConfig): Promise<Result<null>> {
    return del(`${urls.checkout(config)}/storedPaymentMethods/${storedPaymentMethodId}`, {
      config,
    });
  },
};

// ─── Orders ───────────────────────────────────────────────────────────────────

export const orders = {
  /** Get the balance of a gift card. */
  getBalance(
    params: GetBalanceRequest,
    config: AdyenConfig,
  ): Promise<Result<GetBalanceResponse>> {
    return post(`${urls.checkout(config)}/paymentMethods/balance`, params, { config });
  },

  /** Create a partial-payment order. */
  create(
    params: CreateOrderRequest,
    config: AdyenConfig,
  ): Promise<Result<CreateOrderResponse>> {
    return post(`${urls.checkout(config)}/orders`, params, { config });
  },

  /** Cancel a partial-payment order. */
  cancel(
    params: CancelOrderRequest,
    config: AdyenConfig,
  ): Promise<Result<CancelOrderResponse>> {
    return post(`${urls.checkout(config)}/orders/cancel`, params, { config });
  },
};

// ─── Donations ────────────────────────────────────────────────────────────────

export const donations = {
  /** List donation campaigns. */
  listCampaigns(
    params: DonationCampaignRequest,
    config: AdyenConfig,
  ): Promise<Result<ListDonationCampaignsResponse>> {
    return post(`${urls.checkout(config)}/donationCampaigns`, params, { config });
  },

  /** Make a donation. */
  create(
    params: CreateDonationRequest,
    config: AdyenConfig,
  ): Promise<Result<DonationResponse>> {
    return post(`${urls.checkout(config)}/donations`, params, { config });
  },
};

// ─── Utility ─────────────────────────────────────────────────────────────────

export const utility = {
  /** Create originKey values for domains. */
  createOriginKeys(
    params: OriginKeysRequest,
    config: AdyenConfig,
  ): Promise<Result<OriginKeysResponse>> {
    return post(`${urls.checkout(config)}/originKeys`, params, { config });
  },

  /** Get an Apple Pay session. */
  getApplePaySession(
    params: ApplePaySessionRequest,
    config: AdyenConfig,
  ): Promise<Result<ApplePaySessionResponse>> {
    return post(`${urls.checkout(config)}/applePay/sessions`, params, { config });
  },

  /** Update order for PayPal Express Checkout. */
  updatePayPalOrder(
    params: UpdatePayPalOrderRequest,
    config: AdyenConfig,
  ): Promise<Result<UpdatePayPalOrderResponse>> {
    return post(`${urls.checkout(config)}/paypal/updateOrder`, params, { config });
  },

  /** Validate a shopper ID. */
  validateShopperId(
    params: ValidateShopperIdRequest,
    config: AdyenConfig,
  ): Promise<Result<ValidateShopperIdResponse>> {
    return post(`${urls.checkout(config)}/validateShopperId`, params, { config });
  },
};
