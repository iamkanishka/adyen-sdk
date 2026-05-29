/**
 * Adyen API Types
 *
 * Comprehensive request/response types for all Adyen APIs covered by this client:
 *   - Checkout v72
 *   - Management v3
 *   - Balance Platform v2
 *   - Transfers v4
 *   - Legal Entity v4
 *   - Capital v1
 *   - BinLookup v54
 *   - Disputes v30
 *   - Payout v68
 *   - Recurring v68
 *   - Classic Payment v68
 *   - Webhooks v1
 *   - Foreign Exchange v1
 *   - Open Banking v1
 *   - Terminal / Nexo
 *   - Management (Terminals, Stores, Users, API credentials, Split configs, Android)
 */

// ─── Shared primitives ───────────────────────────────────────────────────────

export interface Amount {
  readonly currency: string;
  readonly value: number;
}

export interface Address {
  readonly city?: string;
  readonly country: string;
  readonly houseNumberOrName?: string;
  readonly postalCode?: string;
  readonly stateOrProvince?: string;
  readonly street?: string;
}

export interface Name {
  readonly firstName: string;
  readonly lastName: string;
}

export interface BrowserInfo {
  readonly acceptHeader: string;
  readonly colorDepth: number;
  readonly javaEnabled: boolean;
  readonly language: string;
  readonly screenHeight: number;
  readonly screenWidth: number;
  readonly timeZoneOffset: number;
  readonly userAgent: string;
}

export interface LineItem {
  readonly id?: string;
  readonly description?: string;
  readonly quantity?: number;
  readonly amountIncludingTax?: number;
  readonly amountExcludingTax?: number;
  readonly taxAmount?: number;
  readonly taxPercentage?: number;
  readonly taxCategory?: string;
  readonly brand?: string;
  readonly color?: string;
  readonly size?: string;
  readonly sku?: string;
  readonly upc?: string;
  readonly imageUrl?: string;
  readonly itemCategory?: string;
  readonly productUrl?: string;
  readonly receiverEmail?: string;
  readonly senderEmail?: string;
}

export interface Split {
  readonly account?: string;
  readonly amount?: Amount;
  readonly description?: string;
  readonly reference?: string;
  readonly type:
    | "BalanceAccount"
    | "Commission"
    | "Default"
    | "MarketPlace"
    | "PaymentFee"
    | "Remainder"
    | "Surcharge"
    | "Tip"
    | "VAT";
}

export type AdditionalData = Readonly<Record<string, string>>;

export type RecurringProcessingModel = "CardOnFile" | "Subscription" | "UnscheduledCardOnFile";

export type ShopperInteraction = "Ecommerce" | "ContAuth" | "Moto" | "POS";

export type Channel = "Web" | "iOS" | "Android" | "ReactNative";

// ─── Payment Method objects ──────────────────────────────────────────────────

export interface CardPaymentMethod {
  readonly type: "scheme";
  readonly number?: string;
  readonly expiryMonth?: string;
  readonly expiryYear?: string;
  readonly holderName?: string;
  readonly cvc?: string;
  readonly encryptedCardNumber?: string;
  readonly encryptedExpiryMonth?: string;
  readonly encryptedExpiryYear?: string;
  readonly encryptedSecurityCode?: string;
  readonly brand?: string;
}

export interface StoredPaymentMethod {
  readonly type: string;
  readonly storedPaymentMethodId: string;
  readonly encryptedSecurityCode?: string;
}

export interface IdealPaymentMethod {
  readonly type: "ideal";
  readonly issuer?: string;
}

export interface PaypalPaymentMethod {
  readonly type: "paypal";
  readonly subtype?: "sdk" | "redirect";
}

export interface KlarnaPaymentMethod {
  readonly type: "klarna" | "klarna_paynow" | "klarna_account";
}

export interface GooglePayPaymentMethod {
  readonly type: "paywithgoogle";
  readonly googlePayToken: string;
}

export interface ApplePayPaymentMethod {
  readonly type: "applepay";
  readonly applePayToken: string;
}

export interface GenericPaymentMethod {
  readonly type: string;
  readonly [key: string]: unknown;
}

export type PaymentMethod =
  | CardPaymentMethod
  | StoredPaymentMethod
  | IdealPaymentMethod
  | PaypalPaymentMethod
  | KlarnaPaymentMethod
  | GooglePayPaymentMethod
  | ApplePayPaymentMethod
  | GenericPaymentMethod;

// ─── Checkout: Sessions ──────────────────────────────────────────────────────

export interface CreateSessionRequest {
  readonly amount: Amount;
  readonly merchantAccount: string;
  readonly reference: string;
  readonly returnUrl: string;
  readonly countryCode?: string;
  readonly shopperLocale?: string;
  readonly shopperEmail?: string;
  readonly shopperReference?: string;
  readonly shopperName?: Name;
  readonly billingAddress?: Address;
  readonly deliveryAddress?: Address;
  readonly storePaymentMethod?: boolean;
  readonly recurringProcessingModel?: RecurringProcessingModel;
  readonly lineItems?: readonly LineItem[];
  readonly channel?: Channel;
  readonly expiresAt?: string;
  readonly allowedPaymentMethods?: readonly string[];
  readonly blockedPaymentMethods?: readonly string[];
  readonly splitCardFundingSources?: boolean;
  readonly splits?: readonly Split[];
  readonly metadata?: Record<string, string>;
  readonly additionalData?: AdditionalData;
  readonly [key: string]: unknown;
}

export interface SessionResponse {
  readonly id: string;
  readonly sessionData: string;
  readonly merchantAccount: string;
  readonly amount: Amount;
  readonly expiresAt: string;
  readonly reference: string;
  readonly returnUrl: string;
  readonly status?: string;
  readonly resultCode?: string;
  readonly [key: string]: unknown;
}

// ─── Checkout: Payments ──────────────────────────────────────────────────────

export interface ThreeDS2RequestData {
  readonly deviceChannel?: string;
  readonly challengeIndicator?: string;
  readonly notificationURL?: string;
  readonly threeDSRequestorURL?: string;
  readonly threeDSRequestorName?: string;
  readonly threeDSRequestorID?: string;
}

export interface CreatePaymentRequest {
  readonly amount: Amount;
  readonly merchantAccount: string;
  readonly reference: string;
  readonly returnUrl: string;
  readonly paymentMethod: PaymentMethod;
  readonly billingAddress?: Address;
  readonly deliveryAddress?: Address;
  readonly shopperEmail?: string;
  readonly shopperIP?: string;
  readonly shopperLocale?: string;
  readonly shopperName?: Name;
  readonly shopperReference?: string;
  readonly shopperInteraction?: ShopperInteraction;
  readonly shopperStatement?: string;
  readonly recurringProcessingModel?: RecurringProcessingModel;
  readonly storePaymentMethod?: boolean;
  readonly channel?: Channel;
  readonly origin?: string;
  readonly browserInfo?: BrowserInfo;
  readonly lineItems?: readonly LineItem[];
  readonly splits?: readonly Split[];
  readonly captureDelayHours?: number;
  readonly authenticationData?: {
    readonly attemptAuthentication?: "always" | "never";
    readonly threeDSRequestData?: ThreeDS2RequestData;
  };
  readonly additionalData?: AdditionalData;
  readonly metadata?: Record<string, string>;
  readonly enableOneClick?: boolean;
  readonly enablePayOut?: boolean;
  readonly enableRecurring?: boolean;
  readonly mpiData?: Record<string, string>;
  readonly applicationInfo?: {
    readonly adyenLibrary?: { readonly name: string; readonly version: string };
    readonly adyenPaymentSource?: { readonly name: string; readonly version: string };
    readonly externalPlatform?: {
      readonly name: string;
      readonly version: string;
      readonly integrator?: string;
    };
    readonly merchantApplication?: { readonly name: string; readonly version: string };
    readonly merchantDevice?: {
      readonly os?: string;
      readonly osVersion?: string;
      readonly identifier?: string;
    };
    readonly shopperInteractionDevice?: {
      readonly locale?: string;
      readonly os?: string;
      readonly osVersion?: string;
    };
  };
  readonly [key: string]: unknown;
}

export type ResultCode =
  | "Authorised"
  | "Cancelled"
  | "ChallengeShopper"
  | "Error"
  | "IdentifyShopper"
  | "Pending"
  | "PresentToShopper"
  | "Received"
  | "RedirectShopper"
  | "Refused";

export interface CheckoutAction {
  readonly type: string;
  readonly url?: string;
  readonly method?: string;
  readonly paymentData?: string;
  readonly paymentMethodType?: string;
  readonly token?: string;
  readonly sdkData?: Record<string, string>;
  readonly authorisationToken?: string;
  readonly subtype?: string;
  readonly qrCodeData?: string;
  readonly [key: string]: unknown;
}

export interface FraudResult {
  readonly accountScore: number;
  readonly results?: readonly {
    readonly FraudCheckResult: {
      readonly accountScore: number;
      readonly checkId: number;
      readonly name: string;
    };
  }[];
}

export interface PaymentResponse {
  readonly resultCode: ResultCode;
  readonly pspReference?: string;
  readonly merchantReference?: string;
  readonly action?: CheckoutAction;
  readonly refusalReason?: string;
  readonly refusalReasonCode?: string;
  readonly authCode?: string;
  readonly additionalData?: AdditionalData;
  readonly fraudResult?: FraudResult;
  readonly order?: {
    readonly orderData: string;
    readonly pspReference: string;
    readonly amount?: Amount;
    readonly expiresAt?: string;
    readonly reference?: string;
    readonly remainingAmount?: Amount;
  };
  readonly amount?: Amount;
  readonly details?: readonly { readonly key: string; readonly type: string }[];
  readonly paymentData?: string;
  readonly redirect?: {
    readonly data?: Record<string, string>;
    readonly method?: string;
    readonly url?: string;
  };
  readonly threeDS2Result?: Record<string, unknown>;
  readonly [key: string]: unknown;
}

export interface SubmitDetailsRequest {
  readonly details: Record<string, string>;
  readonly paymentData?: string;
  readonly sessionData?: string;
  readonly threeDSAuthenticationOnly?: boolean;
}

// ─── Checkout: Payment Methods ───────────────────────────────────────────────

export interface ListPaymentMethodsRequest {
  readonly merchantAccount: string;
  readonly amount?: Amount;
  readonly countryCode?: string;
  readonly channel?: Channel;
  readonly shopperLocale?: string;
  readonly shopperReference?: string;
  readonly blockedPaymentMethods?: readonly string[];
  readonly allowedPaymentMethods?: readonly string[];
  readonly [key: string]: unknown;
}

export interface StoredPaymentMethodDetails {
  readonly id?: string;
  readonly type?: string;
  readonly brand?: string;
  readonly holderName?: string;
  readonly expiryMonth?: string;
  readonly expiryYear?: string;
  readonly lastFour?: string;
  readonly name?: string;
  readonly shopperEmail?: string;
  readonly supportedShopperInteractions?: readonly string[];
}

export interface PaymentMethodDetails {
  readonly name: string;
  readonly type: string;
  readonly brands?: readonly string[];
  readonly fundingSource?: string;
  readonly details?: readonly {
    readonly key: string;
    readonly type: string;
    readonly optional?: boolean;
  }[];
  readonly issuers?: readonly { readonly id: string; readonly name: string }[];
  readonly configuration?: Record<string, string>;
}

export interface ListPaymentMethodsResponse {
  readonly paymentMethods?: readonly PaymentMethodDetails[];
  readonly storedPaymentMethods?: readonly StoredPaymentMethodDetails[];
}

export interface CardDetailsRequest {
  readonly cardNumber: string;
  readonly merchantAccount: string;
  readonly countryCode?: string;
  readonly supportedBrands?: readonly string[];
}

export interface CardDetailsResponse {
  readonly brands?: readonly {
    readonly brand: string;
    readonly supported: boolean;
    readonly brandImageUrl?: string;
    readonly cvcPolicy?: string;
    readonly enableLuhnCheck?: boolean;
    readonly expiryDatePolicy?: string;
    readonly issuingCountryCode?: string;
    readonly paymentMethodVariant?: string;
  }[];
}

// ─── Checkout: Modifications ─────────────────────────────────────────────────

export interface ModificationRequest {
  readonly merchantAccount?: string;
  readonly amount?: Amount;
  readonly reference?: string;
  readonly splits?: readonly Split[];
  readonly additionalData?: AdditionalData;
  readonly applicationInfo?: Record<string, unknown>;
  readonly industryUsage?:
    | "UnscheduledCardOnFile"
    | "Subscription"
    | "DelayedCharge"
    | "InstallmentPayment"
    | "NoShow";
  readonly [key: string]: unknown;
}

export interface ModificationResponse {
  readonly pspReference: string;
  readonly status?: string;
  readonly merchantReference?: string;
  readonly reference?: string;
  readonly amount?: Amount;
  readonly paymentPspReference?: string;
  readonly merchantAccount?: string;
  readonly splits?: readonly Split[];
}

// ─── Checkout: Payment Links ──────────────────────────────────────────────────

export interface CreatePaymentLinkRequest {
  readonly amount: Amount;
  readonly merchantAccount: string;
  readonly reference: string;
  readonly returnUrl?: string;
  readonly description?: string;
  readonly expiresAt?: string;
  readonly reusable?: boolean;
  readonly shopperEmail?: string;
  readonly shopperName?: Name;
  readonly billingAddress?: Address;
  readonly deliveryAddress?: Address;
  readonly lineItems?: readonly LineItem[];
  readonly splits?: readonly Split[];
  readonly countryCode?: string;
  readonly shopperLocale?: string;
  readonly allowedPaymentMethods?: readonly string[];
  readonly blockedPaymentMethods?: readonly string[];
  readonly metadata?: Record<string, string>;
  readonly [key: string]: unknown;
}

export interface PaymentLinkResponse {
  readonly id: string;
  readonly url: string;
  readonly reference: string;
  readonly amount: Amount;
  readonly merchantAccount: string;
  readonly status: "active" | "completed" | "expired" | "paid";
  readonly expiresAt?: string;
  readonly description?: string;
  readonly reusable?: boolean;
  readonly shopperEmail?: string;
  readonly returnUrl?: string;
  readonly [key: string]: unknown;
}

export interface UpdatePaymentLinkRequest {
  readonly status: "expired";
}

// ─── Checkout: Recurring / Stored Payment Methods ────────────────────────────

export interface StoredPaymentMethodResponse {
  readonly id: string;
  readonly merchantAccount?: string;
  readonly shopperReference?: string;
  readonly type?: string;
  readonly brand?: string;
  readonly holderName?: string;
  readonly expiryMonth?: string;
  readonly expiryYear?: string;
  readonly lastFour?: string;
  readonly name?: string;
  readonly shopperEmail?: string;
  readonly supportedShopperInteractions?: readonly string[];
  readonly recurringDetailReference?: string;
  readonly creationDate?: string;
}

export interface ListStoredPaymentMethodsResponse {
  readonly merchantAccount?: string;
  readonly shopperReference?: string;
  readonly storedPaymentMethods?: readonly StoredPaymentMethodResponse[];
}

export interface CreateTokenRequest {
  readonly merchantAccount: string;
  readonly shopperReference: string;
  readonly paymentMethod: PaymentMethod;
  readonly billingAddress?: Address;
  readonly shopperEmail?: string;
  readonly shopperName?: Name;
  readonly shopperIP?: string;
  readonly shopperInteraction?: ShopperInteraction;
  readonly recurringProcessingModel?: RecurringProcessingModel;
  readonly [key: string]: unknown;
}

// ─── Checkout: Orders ────────────────────────────────────────────────────────

export interface GetBalanceRequest {
  readonly merchantAccount: string;
  readonly paymentMethod: PaymentMethod;
  readonly amount?: Amount;
  readonly reference?: string;
}

export interface GetBalanceResponse {
  readonly balance: Amount;
  readonly pspReference?: string;
  readonly resultCode?: string;
  readonly transactionLimit?: Amount;
}

export interface CreateOrderRequest {
  readonly merchantAccount: string;
  readonly reference: string;
  readonly amount: Amount;
  readonly expiresAt?: string;
}

export interface CreateOrderResponse {
  readonly expiresAt: string;
  readonly orderData: string;
  readonly pspReference: string;
  readonly reference?: string;
  readonly remainingAmount: Amount;
  readonly resultCode: string;
}

export interface CancelOrderRequest {
  readonly merchantAccount: string;
  readonly order: { readonly orderData: string; readonly pspReference: string };
}

export interface CancelOrderResponse {
  readonly pspReference: string;
  readonly resultCode: string;
}

// ─── Checkout: Donations ─────────────────────────────────────────────────────

export interface DonationCampaignRequest {
  readonly merchantAccount: string;
  readonly amount?: Amount;
  readonly countryCode?: string;
}

export interface DonationCampaign {
  readonly id: string;
  readonly name: string;
  readonly description?: string;
  readonly logoUrl?: string;
  readonly websiteUrl?: string;
  readonly nonprofitName?: string;
  readonly causeName?: string;
  readonly amounts?: readonly Amount[];
}

export interface ListDonationCampaignsResponse {
  readonly donationCampaigns?: readonly DonationCampaign[];
}

export interface CreateDonationRequest {
  readonly merchantAccount: string;
  readonly donationAccount: string;
  readonly amount: Amount;
  readonly reference: string;
  readonly returnUrl: string;
  readonly paymentMethod: PaymentMethod;
  readonly donationCampaignId?: string;
  readonly [key: string]: unknown;
}

export interface DonationResponse {
  readonly id?: string;
  readonly status?: string;
  readonly amount?: Amount;
  readonly pspReference?: string;
  readonly reference?: string;
  readonly donationAccount?: string;
  readonly merchantAccount?: string;
}

// ─── Checkout: Utility ───────────────────────────────────────────────────────

export interface OriginKeysRequest {
  readonly originDomains: readonly string[];
}

export interface OriginKeysResponse {
  readonly originKeys: Record<string, string>;
}

export interface ApplePaySessionRequest {
  readonly displayName: string;
  readonly domainName: string;
  readonly merchantIdentifier: string;
}

export interface ApplePaySessionResponse {
  readonly data: string;
}

export interface UpdatePayPalOrderRequest {
  readonly merchantAccount: string;
  readonly orderId: string;
  readonly amount?: Amount;
  readonly deliveryAddress?: Address;
  readonly lineItems?: readonly LineItem[];
  readonly [key: string]: unknown;
}

export interface UpdatePayPalOrderResponse {
  readonly status?: string;
  readonly pspReference?: string;
}

export interface ValidateShopperIdRequest {
  readonly merchantAccount: string;
  readonly shopperReference: string;
  readonly [key: string]: unknown;
}

export interface ValidateShopperIdResponse {
  readonly isValid: boolean;
  readonly shopperReference?: string;
  readonly pspReference?: string;
}

// ─── BinLookup ───────────────────────────────────────────────────────────────

export interface ThreeDS2AvailabilityRequest {
  readonly merchantAccount: string;
  readonly cardNumber?: string;
  readonly brands?: readonly string[];
  readonly recurringDetailReference?: string;
  readonly shopperReference?: string;
}

export interface ThreeDS2AvailabilityResponse {
  readonly binDetails?: {
    readonly issuerCountry?: string;
  };
  readonly dsPublicKeys?: readonly {
    readonly brand: string;
    readonly directoryServerId: string;
    readonly publicKey: string;
    readonly rootCertificates?: string;
  }[];
  readonly threeDS1Supported?: boolean;
  readonly threeDS2CardRangeDetails?: readonly Record<string, string>[];
  readonly threeDS2supported?: boolean;
}

export interface CostEstimateRequest {
  readonly merchantAccount: string;
  readonly amount: Amount;
  readonly merchantDetails?: {
    readonly countryCode?: string;
    readonly enrollment3d?: boolean;
    readonly mcc?: string;
  };
  readonly assumptions?: {
    readonly assumeLevel3Data?: boolean;
    readonly assume3DS?: boolean;
  };
  readonly cardNumber?: string;
  readonly encryptedCardNumber?: string;
  readonly shopperReference?: string;
  readonly recurringDetailReference?: string;
  readonly selectedRecurringDetailReference?: string;
  readonly shopperInteraction?: ShopperInteraction;
}

export interface CostEstimateResponse {
  readonly additionalData?: AdditionalData;
  readonly costEstimateAmount?: Amount;
  readonly resultCode?: string;
  readonly surchargeType?: string;
}

// ─── Disputes ────────────────────────────────────────────────────────────────

export interface AcceptDisputeRequest {
  readonly disputePspReference: string;
  readonly merchantAccountCode: string;
}

export interface AcceptDisputeResponse {
  readonly disputeServiceResult?: {
    readonly errorMessage?: string;
    readonly success: boolean;
  };
}

export interface DefendDisputeRequest {
  readonly disputePspReference: string;
  readonly merchantAccountCode: string;
  readonly defenseReasonCode: string;
}

export interface DeleteDisputeDocumentRequest {
  readonly disputePspReference: string;
  readonly merchantAccountCode: string;
  readonly defenseDocumentType: string;
}

export interface GetApplicableDefenseReasonsRequest {
  readonly disputePspReference: string;
  readonly merchantAccountCode: string;
}

export interface DefenseReason {
  readonly defenseReasonCode: string;
  readonly satisfied?: boolean;
  readonly supersededByReasons?: readonly string[];
}

export interface GetApplicableDefenseReasonsResponse {
  readonly applicableDefenseReasons?: readonly DefenseReason[];
  readonly disputeServiceResult?: {
    readonly errorMessage?: string;
    readonly success: boolean;
  };
}

export interface SupplyDefenseDocumentRequest {
  readonly disputePspReference: string;
  readonly merchantAccountCode: string;
  readonly defenseDocuments?: readonly {
    readonly content: string;
    readonly contentType: string;
    readonly defenseDocumentTypeCode: string;
  }[];
}

export interface DisputeServiceResponse {
  readonly disputeServiceResult?: {
    readonly errorMessage?: string;
    readonly success: boolean;
  };
}

// ─── Recurring (Classic) ─────────────────────────────────────────────────────

export interface RecurringDetailsRequest {
  readonly merchantAccount: string;
  readonly shopperReference: string;
  readonly recurring?: { readonly contract?: "RECURRING" | "ONECLICK" | "PAYOUT" };
  readonly selectRecurringContract?: boolean;
}

export interface RecurringDetail {
  readonly recurringDetailReference: string;
  readonly paymentMethodVariant?: string;
  readonly name?: string;
  readonly creationDate?: string;
  readonly firstPspReference?: string;
  readonly shopperEmail?: string;
  readonly shopperName?: Name;
  readonly socialSecurityNumber?: string;
  readonly additionalData?: AdditionalData;
  readonly bank?: {
    readonly bankAccountNumber?: string;
    readonly bankCity?: string;
    readonly bankLocationId?: string;
    readonly bankName?: string;
    readonly bic?: string;
    readonly countryCode?: string;
    readonly iban?: string;
    readonly ownerName?: string;
  };
  readonly billingAddress?: Address;
  readonly card?: {
    readonly cvc?: string;
    readonly expiryMonth?: string;
    readonly expiryYear?: string;
    readonly holderName?: string;
    readonly issueNumber?: string;
    readonly number?: string;
    readonly startMonth?: string;
    readonly startYear?: string;
  };
  readonly contractTypes?: readonly string[];
  readonly variant?: string;
}

export interface ListRecurringDetailsResponse {
  readonly creationDate?: string;
  readonly details?: readonly { readonly RecurringDetail: RecurringDetail }[];
  readonly invalidOneclickContracts?: string;
  readonly lastKnownShopperEmail?: string;
  readonly shopperReference?: string;
}

export interface DisableRecurringRequest {
  readonly merchantAccount: string;
  readonly shopperReference: string;
  readonly recurringDetailReference?: string;
  readonly contract?: string;
}

export interface DisableRecurringResponse {
  readonly response?: string;
}

export interface CreatePermitRequest {
  readonly merchantAccount: string;
  readonly originalReference: string;
  readonly permits?: readonly {
    readonly partnerId?: string;
    readonly profileReference?: string;
    readonly restrictions?: {
      readonly maxAmount?: Amount;
      readonly singleTransactionLimit?: Amount;
      readonly singleUsage?: { readonly enabled?: boolean };
    };
  }[];
}

export interface CreatePermitResponse {
  readonly pspReference?: string;
  readonly permits?: readonly {
    readonly partnerId?: string;
    readonly profileReference?: string;
    readonly resultCode?: string;
    readonly token?: string;
  }[];
}

export interface ScheduleAccountUpdaterRequest {
  readonly merchantAccount: string;
  readonly reference: string;
  readonly card?: {
    readonly expiryMonth?: string;
    readonly expiryYear?: string;
    readonly holderName?: string;
    readonly number?: string;
  };
  readonly shopperReference?: string;
  readonly selectedRecurringDetailReference?: string;
}

export interface ScheduleAccountUpdaterResponse {
  readonly pspReference?: string;
  readonly result?: string;
}

export interface NotifyShopperRequest {
  readonly merchantAccount: string;
  readonly shopperReference: string;
  readonly recurringDetailReference?: string;
  readonly storedPaymentMethodId?: string;
  readonly billingDate?: string;
  readonly billingSequenceNumber?: string;
  readonly displayedReference?: string;
  readonly reference?: string;
}

export interface NotifyShopperResponse {
  readonly displayedReference?: string;
  readonly message?: string;
  readonly pspReference?: string;
  readonly reference?: string;
  readonly resultCode?: string;
  readonly shopperNotificationReference?: string;
  readonly storedPaymentMethodId?: string;
}

// ─── Payout (Classic, deprecated) ───────────────────────────────────────────

export interface StorePayoutDetailRequest {
  readonly merchantAccount: string;
  readonly shopperReference: string;
  readonly shopperEmail: string;
  readonly payoutMethod?: string;
  readonly recurring: { readonly contract: "PAYOUT" };
  readonly bank?: {
    readonly bankAccountNumber?: string;
    readonly bankLocationId?: string;
    readonly bankName?: string;
    readonly bic?: string;
    readonly countryCode?: string;
    readonly iban?: string;
    readonly ownerName?: string;
  };
  readonly card?: {
    readonly cvc?: string;
    readonly expiryMonth?: string;
    readonly expiryYear?: string;
    readonly holderName?: string;
    readonly number?: string;
  };
  readonly [key: string]: unknown;
}

export interface StorePayoutDetailResponse {
  readonly pspReference?: string;
  readonly recurringDetailReference?: string;
  readonly resultCode?: string;
}

export interface StoreAndSubmitPayoutRequest extends StorePayoutDetailRequest {
  readonly amount: Amount;
  readonly reference: string;
  readonly selectedBrand?: string;
  readonly entityType?: string;
  readonly nationality?: string;
  readonly dateOfBirth?: string;
}

export interface SubmitPayoutRequest {
  readonly merchantAccount: string;
  readonly shopperReference: string;
  readonly shopperEmail: string;
  readonly amount: Amount;
  readonly reference: string;
  readonly recurring: { readonly contract: "PAYOUT" };
  readonly selectedRecurringDetailReference: string;
  readonly [key: string]: unknown;
}

export interface PayoutResponse {
  readonly pspReference?: string;
  readonly resultCode?: string;
  readonly authCode?: string;
  readonly additionalData?: AdditionalData;
  readonly fraudResult?: FraudResult;
  readonly refusalReason?: string;
}

export interface ReviewPayoutRequest {
  readonly merchantAccount: string;
  readonly originalReference: string;
}

export interface ReviewPayoutResponse {
  readonly pspReference?: string;
  readonly response?: string;
}

export interface InstantPayoutRequest {
  readonly merchantAccount: string;
  readonly amount: Amount;
  readonly reference: string;
  readonly shopperEmail: string;
  readonly shopperReference: string;
  readonly shopperName?: Name;
  readonly dateOfBirth?: string;
  readonly nationality?: string;
  readonly card?: {
    readonly expiryMonth?: string;
    readonly expiryYear?: string;
    readonly holderName?: string;
    readonly number?: string;
    readonly cvc?: string;
  };
  readonly recurring?: { readonly contract?: string };
  readonly selectedRecurringDetailReference?: string;
  readonly [key: string]: unknown;
}

// ─── Management API ───────────────────────────────────────────────────────────

export interface PaginationParams {
  readonly pageNumber?: number;
  readonly pageSize?: number;
}

export interface PaginatedResponse<T> {
  readonly data?: readonly T[];
  readonly itemsTotal?: number;
  readonly pagesTotal?: number;
  readonly _links?: {
    readonly first?: { readonly href: string };
    readonly last?: { readonly href: string };
    readonly next?: { readonly href: string };
    readonly prev?: { readonly href: string };
    readonly self?: { readonly href: string };
  };
}

export interface Company {
  readonly id: string;
  readonly companyId?: string;
  readonly name?: string;
  readonly status?: string;
  readonly description?: string;
  readonly dataCenters?: readonly { readonly livePrefix?: string; readonly name?: string }[];
  readonly primaryBalance?: string;
  readonly reference?: string;
}

export interface Merchant {
  readonly id: string;
  readonly merchantId?: string;
  readonly name?: string;
  readonly status?: string;
  readonly companyId?: string;
  readonly description?: string;
  readonly primaryBalance?: string;
  readonly reference?: string;
  readonly captureDelay?: string;
  readonly defaultShopperInteraction?: string;
  readonly pricingPlan?: string;
  readonly shopperStatement?: string;
  readonly timezone?: string;
  readonly countryCode?: string;
}

export interface CreateMerchantRequest {
  readonly companyId: string;
  readonly reference?: string;
  readonly description?: string;
  readonly businessLineId?: string;
  readonly legalEntityId: string;
}

export interface Store {
  readonly id: string;
  readonly description?: string;
  readonly externalReferenceId?: string;
  readonly merchantId?: string;
  readonly reference?: string;
  readonly shopperStatement?: string;
  readonly status?: string;
  readonly address?: {
    readonly city?: string;
    readonly countryCode: string;
    readonly line1?: string;
    readonly line2?: string;
    readonly line3?: string;
    readonly postalCode?: string;
    readonly stateOrProvince?: string;
  };
  readonly businessLineIds?: readonly string[];
  readonly phoneNumber?: string;
  readonly splitConfiguration?: { readonly splitConfigurationId?: string };
}

export interface CreateStoreRequest {
  readonly description?: string;
  readonly externalReferenceId?: string;
  readonly reference?: string;
  readonly shopperStatement?: string;
  readonly address?: Store["address"];
  readonly businessLineIds?: readonly string[];
  readonly splitConfiguration?: Store["splitConfiguration"];
  readonly phoneNumber?: string;
}

export interface ManagementUser {
  readonly id: string;
  readonly email?: string;
  readonly firstName?: string;
  readonly lastName?: string;
  readonly active?: boolean;
  readonly roles?: readonly string[];
  readonly associatedMerchantAccounts?: readonly string[];
  readonly timeZoneCode?: string;
  readonly username?: string;
}

export interface CreateUserRequest {
  readonly email: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly roles?: readonly string[];
  readonly associatedMerchantAccounts?: readonly string[];
  readonly timeZoneCode?: string;
}

export interface ApiCredential {
  readonly id: string;
  readonly active?: boolean;
  readonly allowedIpAddresses?: readonly string[];
  readonly allowedOrigins?: readonly {
    readonly id: string;
    readonly domain: string;
    readonly _links?: Record<string, { readonly href: string }>;
  }[];
  readonly apiKey?: string;
  readonly clientKey?: string;
  readonly company?: { readonly id?: string; readonly name?: string };
  readonly description?: string;
  readonly roles?: readonly string[];
  readonly username?: string;
  readonly _links?: Record<string, { readonly href: string }>;
}

export interface CreateApiCredentialRequest {
  readonly roles?: readonly string[];
  readonly allowedOrigins?: readonly string[];
  readonly description?: string;
}

export interface AllowedOrigin {
  readonly id: string;
  readonly domain: string;
  readonly _links?: Record<string, { readonly href: string }>;
}

export interface AddAllowedOriginRequest {
  readonly domain: string;
}

export interface GenerateClientKeyResponse {
  readonly clientKey: string;
}

export interface WebhookSettings {
  readonly id: string;
  readonly type: string;
  readonly url: string;
  readonly username?: string;
  readonly password?: string;
  readonly active?: boolean;
  readonly communicationFormat?: string;
  readonly encryptionProtocol?: string;
  readonly description?: string;
  readonly acceptsExpiredCertificate?: boolean;
  readonly acceptsSelfSignedCertificate?: boolean;
  readonly acceptsUntrustedRootCertificate?: boolean;
  readonly filterMerchantAccountType?: string;
  readonly filterMerchantAccounts?: readonly string[];
  readonly hasPassword?: boolean;
  readonly hasError?: boolean;
  readonly links?: Record<string, { readonly href: string }>;
}

export interface CreateWebhookRequest {
  readonly type: string;
  readonly url: string;
  readonly username?: string;
  readonly password?: string;
  readonly active?: boolean;
  readonly communicationFormat?: "JSON" | "SOAP" | "HTTP";
  readonly description?: string;
  readonly encryptionProtocol?: "HTTP" | "TLSv1.2" | "TLSv1.3";
  readonly filterMerchantAccountType?: "allAccounts" | "includeAccounts" | "excludeAccounts";
  readonly filterMerchantAccounts?: readonly string[];
}

export interface TestWebhookResponse {
  readonly data?: readonly {
    readonly merchantId?: string;
    readonly output?: string;
    readonly requestSent?: string;
    readonly responseCode?: string;
    readonly responseTime?: string;
    readonly status?: string;
  }[];
}

export interface WebhookKey {
  readonly hmacKey?: string;
}

export interface PaymentMethodSettings {
  readonly id: string;
  readonly type: string;
  readonly enabled?: boolean;
  readonly notAllowed?: boolean;
  readonly verification?: { readonly status?: string };
  readonly currencies?: readonly string[];
  readonly countries?: readonly string[];
  readonly businessLineId?: string;
}

export interface UpdatePaymentMethodRequest {
  readonly enabled?: boolean;
  readonly countries?: readonly string[];
  readonly currencies?: readonly string[];
  readonly businessLineId?: string;
}

export interface AddPaymentMethodRequest {
  readonly type: string;
  readonly countries?: readonly string[];
  readonly currencies?: readonly string[];
  readonly businessLineId?: string;
}

export interface Terminal {
  readonly id: string;
  readonly model?: string;
  readonly serialNumber?: string;
  readonly status?: string;
  readonly firmwareVersion?: string;
  readonly assignment?: {
    readonly companyId?: string;
    readonly merchantId?: string;
    readonly merchantInventory?: boolean;
    readonly storeId?: string;
  };
  readonly wifi?: { readonly ipAddress?: string; readonly macAddress?: string };
  readonly ethernet?: { readonly ipAddress?: string; readonly macAddress?: string };
  readonly bluetooth?: { readonly ipAddress?: string; readonly macAddress?: string };
}

export interface ReassignTerminalRequest {
  readonly companyId?: string;
  readonly merchantId?: string;
  readonly merchantInventory?: boolean;
  readonly storeId?: string;
}

export interface TerminalAction {
  readonly id?: string;
  readonly boardingToken?: string;
  readonly companyId?: string;
  readonly confirmedAt?: string;
  readonly createdAt?: string;
  readonly description?: string;
  readonly merchantId?: string;
  readonly result?: Record<string, string>;
  readonly scheduledAt?: string;
  readonly status?: string;
  readonly storeId?: string;
  readonly terminalId?: string;
  readonly type?: string;
}

export interface ScheduleTerminalActionRequest {
  readonly terminalIds?: readonly string[];
  readonly scheduledAt?: string;
  readonly saleToPoiMessage?: Record<string, unknown>;
}

export interface ScheduleTerminalActionResponse {
  readonly actionDetails?: Record<string, unknown>;
  readonly companyId?: string;
  readonly merchantId?: string;
  readonly items?: readonly {
    readonly id?: string;
    readonly status?: string;
    readonly terminalId?: string;
  }[];
  readonly scheduledAt?: string;
  readonly storeId?: string;
  readonly terminalIds?: readonly string[];
  readonly type?: string;
}

export interface TerminalOrder {
  readonly billingEntity?: {
    readonly address?: Record<string, string>;
    readonly email?: string;
    readonly id?: string;
    readonly name?: string;
    readonly taxId?: string;
  };
  readonly customerOrderReference?: string;
  readonly id?: string;
  readonly items?: readonly {
    readonly description?: string;
    readonly id?: string;
    readonly name?: string;
    readonly quantity?: number;
  }[];
  readonly orderDate?: string;
  readonly status?: string;
  readonly trackingUrl?: string;
}

export interface CreateTerminalOrderRequest {
  readonly billingEntityId: string;
  readonly customerOrderReference?: string;
  readonly items: readonly {
    readonly name: string;
    readonly quantity: number;
  }[];
  readonly shippingLocationId: string;
}

export interface TerminalSettings {
  readonly connectivity?: Record<string, unknown>;
  readonly gratuity?: Record<string, unknown>;
  readonly hardware?: Record<string, unknown>;
  readonly localization?: {
    readonly currency?: string;
    readonly language?: string;
    readonly timezone?: string;
  };
  readonly nexo?: Record<string, unknown>;
  readonly offlineProcessing?: Record<string, unknown>;
  readonly opi?: Record<string, unknown>;
  readonly passcodes?: Record<string, unknown>;
  readonly payment?: Record<string, unknown>;
  readonly receiptOptions?: Record<string, unknown>;
  readonly receiptPrinting?: Record<string, unknown>;
  readonly refunds?: Record<string, unknown>;
  readonly reboot?: Record<string, unknown>;
  readonly signature?: Record<string, unknown>;
  readonly softwareUpdateSchedule?: Record<string, unknown>;
  readonly standalone?: Record<string, unknown>;
  readonly surcharge?: Record<string, unknown>;
  readonly tap?: Record<string, unknown>;
  readonly tapToPay?: Record<string, unknown>;
  readonly timeouts?: Record<string, unknown>;
}

export interface TerminalLogo {
  readonly data?: string;
}

export interface AndroidApp {
  readonly id?: string;
  readonly description?: string;
  readonly label?: string;
  readonly packageName?: string;
  readonly status?: string;
  readonly versionCode?: number;
  readonly versionName?: string;
}

export interface AndroidCertificate {
  readonly description?: string;
  readonly extension?: string;
  readonly id?: string;
  readonly label?: string;
  readonly notAfter?: string;
  readonly notBefore?: string;
}

export interface UploadAndroidAppRequest {
  readonly data: string;
  readonly description?: string;
}

export interface UploadAndroidCertificateRequest {
  readonly data: string;
  readonly description?: string;
}

export interface SplitConfiguration {
  readonly id?: string;
  readonly description?: string;
  readonly merchant?: string;
  readonly rules?: readonly SplitRule[];
}

export interface SplitRule {
  readonly id?: string;
  readonly currency?: string;
  readonly description?: string;
  readonly fundingSource?: string;
  readonly paymentInstrumentId?: string;
  readonly paymentMethod?: string;
  readonly shopperInteraction?: string;
  readonly splitLogic?: {
    readonly acquiringFees?: string;
    readonly adyenCommission?: string;
    readonly adyenFees?: string;
    readonly adyenMarkup?: string;
    readonly balanceAccount?: string;
    readonly chargeback?: string;
    readonly interchange?: string;
    readonly paymentFee?: string;
    readonly remainder?: string;
    readonly schemeFee?: string;
    readonly surcharge?: string;
    readonly tip?: string;
    readonly iban?: string;
  };
}

export interface CreateSplitConfigurationRequest {
  readonly description?: string;
  readonly rules?: readonly Omit<SplitRule, "id">[];
}

export interface BalanceControlBalance {
  readonly availableBalance?: Amount;
  readonly balance?: Amount;
  readonly onHoldBalance?: Amount;
  readonly pendingBalance?: Amount;
  readonly pendingCheckBalance?: Amount;
  readonly payoutBalance?: Amount;
  readonly reserveBalance?: Amount;
}

export interface BalanceOverview {
  readonly balances?: readonly BalanceControlBalance[];
  readonly merchantAccountCode?: string;
}

export interface BalanceTransferRequest {
  readonly amount: Amount;
  readonly fromCompanyAccountCode?: string;
  readonly fromMerchantAccountCode?: string;
  readonly toMerchantAccountCode?: string;
  readonly reference?: string;
  readonly reason?: "topUp" | "commission" | "correction" | "other";
}

export interface BalanceTransferResponse {
  readonly amount?: Amount;
  readonly fromMerchantAccountCode?: string;
  readonly reason?: string;
  readonly reference?: string;
  readonly status?: string;
  readonly toMerchantAccountCode?: string;
}

// ─── Balance Platform ─────────────────────────────────────────────────────────

export interface BalancePlatform {
  readonly id: string;
  readonly description?: string;
  readonly status?: string;
}

export interface AccountHolder {
  readonly id: string;
  readonly balancePlatform?: string;
  readonly description?: string;
  readonly legalEntityId?: string;
  readonly primaryBalanceAccount?: string;
  readonly reference?: string;
  readonly status?: "Active" | "Inactive" | "Closed" | "Suspended";
  readonly timeZone?: string;
  readonly capabilities?: Record<string, AccountHolderCapability>;
  readonly contactDetails?: {
    readonly address?: Address;
    readonly email?: string;
    readonly phone?: { readonly number?: string; readonly type?: string };
    readonly webAddress?: string;
  };
  readonly verificationDeadlines?: readonly {
    readonly capabilities?: readonly string[];
    readonly expiresAt?: string;
  }[];
}

export interface AccountHolderCapability {
  readonly allowed?: boolean;
  readonly allowedLevel?: string;
  readonly enabled?: boolean;
  readonly requested?: boolean;
  readonly requestedLevel?: string;
  readonly verificationStatus?: string;
  readonly problems?: readonly {
    readonly entity?: { readonly id?: string; readonly type?: string };
    readonly verificationErrors?: readonly Record<string, string>[];
  }[];
}

export interface CreateAccountHolderRequest {
  readonly balancePlatform?: string;
  readonly description?: string;
  readonly legalEntityId: string;
  readonly reference?: string;
  readonly timeZone?: string;
  readonly capabilities?: Record<
    string,
    { readonly requested: boolean; readonly requestedLevel?: string }
  >;
  readonly contactDetails?: AccountHolder["contactDetails"];
}

export interface BalanceAccount {
  readonly id: string;
  readonly accountHolderId: string;
  readonly balances?: readonly {
    readonly available: number;
    readonly balance: number;
    readonly currency: string;
    readonly onHold: number;
    readonly pending: number;
    readonly reserved: number;
  }[];
  readonly defaultCurrencyCode?: string;
  readonly description?: string;
  readonly reference?: string;
  readonly status?: "Active" | "Inactive" | "Closed";
  readonly timeZone?: string;
}

export interface CreateBalanceAccountRequest {
  readonly accountHolderId: string;
  readonly defaultCurrencyCode?: string;
  readonly description?: string;
  readonly reference?: string;
  readonly timeZone?: string;
  readonly platformPaymentConfiguration?: {
    readonly salesDayClosingTime?: string;
    readonly settlementDelayDays?: number;
  };
}

export interface PaymentInstrument {
  readonly id: string;
  readonly balanceAccountId: string;
  readonly issuingCountryCode: string;
  readonly status?: "Active" | "Inactive" | "Suspended" | "Closed";
  readonly statusReason?: string;
  readonly type: "BankAccount" | "card";
  readonly bankAccount?: {
    readonly accountNumber?: string;
    readonly iban?: string;
    readonly routingNumber?: string;
    readonly sortCode?: string;
    readonly bic?: string;
    readonly countryCode?: string;
    readonly currencyCode?: string;
  };
  readonly card?: {
    readonly bin?: string;
    readonly brand?: string;
    readonly brandVariant?: string;
    readonly cardholderName?: string;
    readonly expiration?: { readonly month: string; readonly year: string };
    readonly formFactor?: string;
    readonly last4?: string;
    readonly number?: string;
  };
  readonly description?: string;
  readonly reference?: string;
}

export interface CreatePaymentInstrumentRequest {
  readonly balanceAccountId: string;
  readonly issuingCountryCode: string;
  readonly type: "BankAccount" | "card";
  readonly description?: string;
  readonly reference?: string;
  readonly card?: {
    readonly formFactor: "physical" | "virtual";
    readonly deliveryContact?: {
      readonly address?: Address;
      readonly email?: string;
      readonly name?: Name;
      readonly phone?: string;
    };
    readonly cardholderName?: string;
    readonly configuration?: Record<string, unknown>;
  };
  readonly bankAccount?: {
    readonly countryCode?: string;
    readonly currencyCode?: string;
    readonly formFactor?: "physical" | "virtual";
  };
}

export interface Sweep {
  readonly id: string;
  readonly balanceAccountId?: string;
  readonly counterparty?: {
    readonly balanceAccountId?: string;
    readonly bankAccountId?: string;
    readonly merchantAccount?: string;
    readonly transferInstrumentId?: string;
  };
  readonly currency: string;
  readonly description?: string;
  readonly reason?: string;
  readonly schedule?: {
    readonly type: "daily" | "weekly" | "monthly" | "balance";
    readonly cronExpression?: string;
  };
  readonly status?: "Active" | "Inactive";
  readonly sweepAmount?: Amount;
  readonly targetAmount?: Amount;
  readonly triggerAmount?: Amount;
  readonly type?: "pull" | "push";
}

export interface CreateSweepRequest {
  readonly counterparty: Sweep["counterparty"];
  readonly currency: string;
  readonly description?: string;
  readonly schedule: Sweep["schedule"];
  readonly status?: "Active" | "Inactive";
  readonly sweepAmount?: Amount;
  readonly targetAmount?: Amount;
  readonly triggerAmount?: Amount;
  readonly type?: "pull" | "push";
}

export interface TransactionRule {
  readonly id?: string;
  readonly description: string;
  readonly entityKey: {
    readonly entityReference: string;
    readonly entityType: string;
  };
  readonly interval: {
    readonly type: "daily" | "weekly" | "monthly" | "lifetime" | "perTransaction";
    readonly dayOfMonth?: number;
    readonly dayOfWeek?: string;
    readonly timeZone?: string;
  };
  readonly outcomeType: "hardBlock" | "softBlock" | "timedBlock" | "scoreBased";
  readonly reference: string;
  readonly ruleRestrictions?: Record<string, unknown>;
  readonly score?: number;
  readonly startDate?: string;
  readonly endDate?: string;
  readonly status?: "Active" | "Inactive";
  readonly type: string;
}

export type CreateTransactionRuleRequest = Omit<TransactionRule, "id">;

export interface BalanceWebhookSetting {
  readonly id?: string;
  readonly balanceAccountId?: string;
  readonly currency?: string;
  readonly threshold?: Amount;
  readonly webhookId?: string;
}

export interface NetworkToken {
  readonly id?: string;
  readonly brand?: string;
  readonly brandVariant?: string;
  readonly device?: {
    readonly id?: string;
    readonly lastActivityAt?: string;
    readonly name?: string;
    readonly status?: string;
    readonly type?: string;
  };
  readonly expiryMonth?: string;
  readonly expiryYear?: string;
  readonly paymentInstrumentId?: string;
  readonly status?: string;
  readonly tokenLastFour?: string;
  readonly updateReason?: string;
  readonly type?: string;
}

export interface GrantOffer {
  readonly id?: string;
  readonly contractType?: string;
  readonly counterparty?: { readonly accountHolderId?: string };
  readonly currency?: string;
  readonly expiresAt?: string;
  readonly grantAmount?: Amount;
  readonly interestPercentage?: number;
  readonly repayment?: {
    readonly basisPoints?: number;
    readonly repaymentPeriod?: { readonly months?: number };
    readonly term?: {
      readonly estimatedRepaymentPeriod?: number;
      readonly maximumRepaymentPeriod?: number;
    };
    readonly threshold?: Amount;
  };
  readonly status?: string;
}

// ─── Transfers ────────────────────────────────────────────────────────────────

export interface Transfer {
  readonly id?: string;
  readonly accountHolder?: { readonly id?: string };
  readonly amount: Amount;
  readonly balanceAccount?: { readonly id?: string };
  readonly balancePlatform?: string;
  readonly category?: "bank" | "card" | "internal" | "issuedCard" | "platformPayment";
  readonly counterparty?: {
    readonly balanceAccountId?: string;
    readonly bankAccount?: {
      readonly accountHolder?: {
        readonly address?: Address;
        readonly fullName?: string;
        readonly taxId?: string;
      };
      readonly accountIdentification?: Record<string, string>;
    };
    readonly card?: { readonly number?: string };
    readonly merchant?: {
      readonly merchantId?: string;
      readonly mcc?: string;
      readonly name?: string;
    };
    readonly transferInstrumentId?: string;
  };
  readonly createdAt?: string;
  readonly description?: string;
  readonly direction?: "incoming" | "outgoing";
  readonly events?: readonly {
    readonly amount?: Amount;
    readonly createdAt?: string;
    readonly status?: string;
  }[];
  readonly reference?: string;
  readonly referenceForBeneficiary?: string;
  readonly sequenceNumber?: number;
  readonly status?: string;
  readonly tracking?: { readonly estimatedArrivalTime?: string; readonly status?: string };
  readonly type?: string;
  readonly reason?: string;
  readonly modificationMerchantReference?: string;
  readonly modificationPspReference?: string;
  readonly panEntryMode?: string;
  readonly processingType?: string;
}

export interface CreateTransferRequest {
  readonly amount: Amount;
  readonly balanceAccountId?: string;
  readonly category: "bank" | "card" | "internal" | "platformPayment";
  readonly counterparty: Transfer["counterparty"];
  readonly description?: string;
  readonly paymentInstrumentId?: string;
  readonly priorities?: readonly string[];
  readonly reference?: string;
  readonly referenceForBeneficiary?: string;
}

export interface ReturnTransferRequest {
  readonly amount?: Amount;
  readonly reference?: string;
}

export interface TransactionListResponse {
  readonly data?: readonly Transfer[];
  readonly _links?: PaginatedResponse<Transfer>["_links"];
}

// ─── Legal Entity ─────────────────────────────────────────────────────────────

export interface LegalEntity {
  readonly id: string;
  readonly capabilities?: Record<string, AccountHolderCapability>;
  readonly documentDetails?: readonly {
    readonly active?: boolean;
    readonly expiryDate?: string;
    readonly issuingCountry?: string;
    readonly issuingState?: string;
    readonly number?: string;
    readonly type?: string;
  }[];
  readonly documents?: readonly { readonly id: string }[];
  readonly entityAssociations?: readonly {
    readonly associatorId?: string;
    readonly entityType?: string;
    readonly jobTitle?: string;
    readonly legalEntityId?: string;
    readonly name?: string;
    readonly type?: string;
  }[];
  readonly individual?: {
    readonly birthData?: { readonly dateOfBirth?: string };
    readonly email?: string;
    readonly identificationData?: {
      readonly cardNumber?: string;
      readonly expiryDate?: string;
      readonly issuerCountry?: string;
      readonly issuerState?: string;
      readonly nationalIdExempt?: boolean;
      readonly number?: string;
      readonly type?: string;
    };
    readonly name?: Name & { readonly infix?: string };
    readonly nationalities?: readonly string[];
    readonly phone?: { readonly number?: string; readonly type?: string };
    readonly residentialAddress?: Address;
    readonly taxInformation?: readonly {
      readonly country?: string;
      readonly number?: string;
      readonly type?: string;
    }[];
  };
  readonly organization?: {
    readonly dateOfIncorporation?: string;
    readonly description?: string;
    readonly doingBusinessAs?: string;
    readonly email?: string;
    readonly legalName?: string;
    readonly phone?: { readonly number?: string; readonly type?: string };
    readonly principalPlaceOfBusiness?: Address;
    readonly registeredAddress?: Address;
    readonly registrationNumber?: string;
    readonly stockData?: {
      readonly marketIdentifier?: string;
      readonly stockNumber?: string;
      readonly tickerSymbol?: string;
    };
    readonly taxInformation?: readonly {
      readonly country?: string;
      readonly number?: string;
      readonly type?: string;
    }[];
    readonly taxReportingClassification?: {
      readonly businessType?: string;
      readonly mainSourceOfIncome?: string;
      readonly type?: string;
    };
    readonly type?: string;
    readonly vatAbsenceReason?: string;
    readonly vatNumber?: string;
    readonly webData?: readonly { readonly webAddress?: string }[];
  };
  readonly soleProprietorship?: {
    readonly countryOfGoverningLaw?: string;
    readonly dateOfIncorporation?: string;
    readonly doingBusinessAs?: string;
    readonly name?: string;
    readonly principalPlaceOfBusiness?: Address;
    readonly registeredAddress?: Address;
    readonly registrationNumber?: string;
    readonly taxInformation?: readonly {
      readonly country?: string;
      readonly number?: string;
      readonly type?: string;
    }[];
    readonly vatAbsenceReason?: string;
    readonly vatNumber?: string;
    readonly webData?: readonly { readonly webAddress?: string }[];
  };
  readonly type?:
    | "individual"
    | "organization"
    | "soleProprietorship"
    | "trust"
    | "unincorporatedPartnership";
  readonly verificationDeadlines?: readonly {
    readonly capabilities?: readonly string[];
    readonly expiresAt?: string;
  }[];
  readonly problems?: readonly Record<string, unknown>[];
  readonly reference?: string;
  readonly transferInstruments?: readonly { readonly id: string }[];
}

export interface CreateLegalEntityRequest {
  readonly type:
    | "individual"
    | "organization"
    | "soleProprietorship"
    | "trust"
    | "unincorporatedPartnership";
  readonly individual?: LegalEntity["individual"];
  readonly organization?: LegalEntity["organization"];
  readonly soleProprietorship?: LegalEntity["soleProprietorship"];
  readonly reference?: string;
  readonly entityAssociations?: LegalEntity["entityAssociations"];
}

export interface VerificationError {
  readonly code?: string;
  readonly message?: string;
  readonly remediatingActions?: readonly { readonly code?: string; readonly message?: string }[];
  readonly subErrors?: readonly VerificationError[];
  readonly type?: string;
}

export interface CheckVerificationErrorsResponse {
  readonly capabilities?: Record<
    string,
    {
      readonly problems?: readonly {
        readonly entity?: Record<string, string>;
        readonly verificationErrors?: readonly VerificationError[];
      }[];
    }
  >;
  readonly entityId?: string;
  readonly problems?: readonly {
    readonly entity?: Record<string, string>;
    readonly verificationErrors?: readonly VerificationError[];
  }[];
}

export interface TransferInstrument {
  readonly id: string;
  readonly legalEntityId: string;
  readonly type: "bankAccount" | "recurringDetail";
  readonly bankAccount?: {
    readonly accountHolder?: {
      readonly address?: Address;
      readonly fullName?: string;
      readonly taxId?: string;
    };
    readonly accountIdentification?: Record<string, string>;
    readonly bankAccountNumber?: string;
    readonly bankCity?: string;
    readonly bankName?: string;
    readonly bic?: string;
    readonly countryCode?: string;
    readonly currencyCode?: string;
    readonly iban?: string;
    readonly ownerName?: string;
    readonly routingNumber?: string;
    readonly sortCode?: string;
  };
  readonly recurringDetailReference?: string;
  readonly capabilities?: Record<string, AccountHolderCapability>;
}

export interface CreateTransferInstrumentRequest {
  readonly legalEntityId: string;
  readonly type: "bankAccount" | "recurringDetail";
  readonly bankAccount?: TransferInstrument["bankAccount"];
  readonly recurringDetailReference?: string;
}

export interface BusinessLine {
  readonly id: string;
  readonly capability?: string;
  readonly industryCode?: string;
  readonly legalEntityId?: string;
  readonly problems?: readonly Record<string, unknown>[];
  readonly salesChannels?: readonly string[];
  readonly service?: string;
  readonly sourceOfFunds?: {
    readonly acquiringBusinessLineId?: string;
    readonly adyenProcessedFunds?: boolean;
    readonly description?: string;
    readonly type?: string;
  };
  readonly webData?: readonly { readonly id?: string; readonly webAddress?: string }[];
  readonly webDataExemption?: { readonly reason?: string };
}

export interface CreateBusinessLineRequest {
  readonly capability?: string;
  readonly industryCode: string;
  readonly legalEntityId: string;
  readonly salesChannels?: readonly string[];
  readonly service: string;
  readonly sourceOfFunds?: BusinessLine["sourceOfFunds"];
  readonly webData?: BusinessLine["webData"];
  readonly webDataExemption?: BusinessLine["webDataExemption"];
}

export interface LegalEntityDocument {
  readonly id: string;
  readonly attachment?: {
    readonly content?: string;
    readonly contentType?: string;
    readonly filename?: string;
    readonly pageNumber?: number;
  };
  readonly attachments?: readonly LegalEntityDocument["attachment"][];
  readonly expiryDate?: string;
  readonly fileName?: string;
  readonly issuingCountry?: string;
  readonly issuingState?: string;
  readonly modificationDate?: string;
  readonly number?: string;
  readonly owner?: { readonly id?: string; readonly type?: string };
  readonly type?: string;
}

export interface UploadDocumentRequest {
  readonly attachment?: LegalEntityDocument["attachment"];
  readonly attachments?: readonly LegalEntityDocument["attachment"][];
  readonly expiryDate?: string;
  readonly issuingCountry?: string;
  readonly issuingState?: string;
  readonly number?: string;
  readonly owner: { readonly id: string; readonly type: string };
  readonly type: string;
}

export interface TermsOfServiceRequest {
  readonly language?: string;
  readonly type?: string;
}

export interface TermsOfServiceResponse {
  readonly document?: string;
  readonly id?: string;
  readonly language?: string;
  readonly type?: string;
  readonly validUntil?: string;
}

export interface AcceptTermsOfServiceRequest {
  readonly acceptedBy: string;
  readonly acceptedFrom?: string;
  readonly ipAddress?: string;
}

export interface AcceptTermsOfServiceResponse {
  readonly acceptedAt?: string;
  readonly id?: string;
  readonly language?: string;
  readonly type?: string;
}

export interface TermsOfServiceAcceptanceInfo {
  readonly acceptedAt?: string;
  readonly acceptedBy?: string;
  readonly id?: string;
  readonly language?: string;
  readonly legalEntityId?: string;
  readonly template?: string;
  readonly type?: string;
}

// ─── Capital ──────────────────────────────────────────────────────────────────

export interface CapitalGrant {
  readonly id?: string;
  readonly accountHolderId?: string;
  readonly balancesAndCosts?: {
    readonly balances?: {
      readonly currency?: string;
      readonly fee?: number;
      readonly principal?: number;
      readonly total?: number;
      readonly totalGranted?: number;
      readonly vatCost?: number;
    };
    readonly costs?: {
      readonly currency?: string;
      readonly repaymentRate?: number;
    };
  };
  readonly contractType?: string;
  readonly counterparty?: { readonly balanceAccountId?: string };
  readonly grantAmount?: Amount;
  readonly grantOfferReference?: string;
  readonly repayment?: GrantOffer["repayment"];
  readonly status?: string;
  readonly fundingSource?: string;
}

export interface RequestCapitalGrantRequest {
  readonly accountHolderId: string;
  readonly grantOfferReference: string;
  readonly counterparty?: { readonly balanceAccountId?: string };
}

// ─── Foreign Exchange ─────────────────────────────────────────────────────────

export interface FxCalculateRequest {
  readonly counterparty: {
    readonly balanceAccountId?: string;
    readonly transferInstrumentId?: string;
  };
  readonly source?: {
    readonly balanceAccountId?: string;
  };
  readonly sourceAmount: Amount;
  readonly targetCurrency?: string;
}

export interface FxRate {
  readonly baseAmount?: Amount;
  readonly buy?: number;
  readonly sell?: number;
  readonly expiresAt?: string;
  readonly pairRate?: number;
  readonly counterpartyAmount?: Amount;
  readonly type?: string;
}

export interface FxCalculateResponse {
  readonly rates?: readonly FxRate[];
}

// ─── Open Banking ─────────────────────────────────────────────────────────────

export interface ConsentRequest {
  readonly aspsp?: string;
  readonly countryCode?: string;
  readonly merchantId?: string;
  readonly paymentInstrumentId?: string;
  readonly psuIpAddress?: string;
  readonly redirectUrl?: string;
  readonly transactionFrom?: string;
  readonly transactionTo?: string;
  readonly [key: string]: unknown;
}

export interface ConsentResponse {
  readonly accountHolderId?: string;
  readonly consentId?: string;
  readonly createdAt?: string;
  readonly expiresAt?: string;
  readonly paymentInstrumentId?: string;
  readonly status?: string;
  readonly url?: string;
  readonly [key: string]: unknown;
}

// ─── Session Auth ─────────────────────────────────────────────────────────────

export interface SessionAuthRequest {
  readonly allowOrigin: string;
  readonly product: string;
  readonly policy?: {
    readonly resources?: readonly { readonly balanceAccountId?: string; readonly type?: string }[];
    readonly roles?: readonly string[];
  };
  readonly role?: string;
}

export interface SessionAuthResponse {
  readonly id?: string;
  readonly token?: string;
  readonly expiresAt?: string;
}

// ─── Nexo Terminal types ──────────────────────────────────────────────────────

export interface NexoSaleToPOIRequest {
  readonly SaleToPOIRequest: {
    readonly MessageHeader: {
      readonly ProtocolVersion?: string;
      readonly MessageClass: string;
      readonly MessageCategory: string;
      readonly MessageType: string;
      readonly ServiceID?: string;
      readonly SaleID?: string;
      readonly POIID?: string;
    };
    readonly [key: string]: unknown;
  };
}

export interface NexoSaleToPOIResponse {
  readonly SaleToPOIResponse?: {
    readonly MessageHeader?: Record<string, string>;
    readonly Response?: {
      readonly Result: "Success" | "Failure" | "Partial";
      readonly ErrorCondition?: string;
      readonly AdditionalResponse?: string;
    };
    readonly [key: string]: unknown;
  };
}

// ─── Webhooks ─────────────────────────────────────────────────────────────────

export type WebhookEventCode =
  | "AUTHORISATION"
  | "AUTHORISATION_ADJUSTMENT"
  | "CANCELLATION"
  | "CANCEL_OR_REFUND"
  | "CAPTURE"
  | "CAPTURE_FAILED"
  | "EXPIRE"
  | "ORDER_CLOSED"
  | "ORDER_OPENED"
  | "REFUND"
  | "REFUNDED_REVERSED"
  | "REFUND_FAILED"
  | "REFUND_WITH_DATA"
  | "REPORT_AVAILABLE"
  | "TECHNICAL_CANCEL"
  | "VOID_PENDING_REFUND"
  | "CHARGEBACK"
  | "CHARGEBACK_REVERSED"
  | "DISPUTE_DEFENSE_PERIOD_ENDED"
  | "INFORMATION_SUPPLIED"
  | "ISSUER_COMMENTS"
  | "ISSUER_RESPONSE_TIMEFRAME_EXPIRED"
  | "NOTIFICATION_OF_CHARGEBACK"
  | "NOTIFICATION_OF_FRAUD"
  | "PREARBITRATION_ACCEPTED"
  | "PREARBITRATION_DECLINED"
  | "PREARBITRATION_ISSUER_WITHDRAWN"
  | "PREARBITRATION_LOST"
  | "PREARBITRATION_OPEN"
  | "PREARBITRATION_WON"
  | "REQUEST_FOR_INFORMATION"
  | "SCHEME_ARBITRATION"
  | "SECOND_CHARGEBACK"
  | "PAIDOUT_REVERSED"
  | "PAYOUT_DECLINE"
  | "PAYOUT_EXPIRE"
  | "PAYOUT_THIRDPARTY"
  | "AUTORESCUE"
  | "CANCEL_AUTORESCUE"
  | "MANUAL_REVIEW_ACCEPT"
  | "MANUAL_REVIEW_REJECT"
  | "OFFER_CLOSED"
  | "POSTPONED_REFUND"
  | "RECURRING_CONTRACT"
  | "ACH_NOTIFICATION_OF_CHANGE"
  | "DIRECT_DEBIT_NOTICE_OF_CHANGE_NOTIFICATION"
  | (string & Record<never, never>);

export interface NotificationItem {
  readonly pspReference: string;
  readonly originalReference?: string;
  readonly merchantAccountCode: string;
  readonly merchantReference: string;
  readonly amount: Amount;
  readonly eventCode: WebhookEventCode;
  readonly success: "true" | "false";
  readonly eventDate?: string;
  readonly paymentMethod?: string;
  readonly operations?: readonly string[];
  readonly reason?: string;
  readonly live?: string;
  readonly additionalData?: Record<string, string>;
  readonly [key: string]: unknown;
}

export interface WebhookPayload {
  readonly live: string;
  readonly notificationItems: readonly {
    readonly NotificationRequestItem: NotificationItem;
  }[];
}

export interface BalancePlatformWebhookPayload {
  readonly createdAt?: string;
  readonly data?: Record<string, unknown>;
  readonly environment?: string;
  readonly type?: string;
}

// ─── Classic: Raise Disputes ──────────────────────────────────────────────────

export interface RaiseDisputeRequest {
  readonly disputeReasonCode?: string;
  readonly merchantAccountCode?: string;
  readonly originalReference?: string;
  readonly [key: string]: unknown;
}

export interface RaiseDisputeResponse {
  readonly disputeServiceResult?: {
    readonly errorMessage?: string;
    readonly success: boolean;
  };
}

// ─── Utility helpers ──────────────────────────────────────────────────────────

/** Generic paginated list wrapper used across Management responses. */
export type ListResponse<T> = PaginatedResponse<T>;

/** Generic empty success response for delete operations. */
export type EmptyResponse = Record<string, never>;

// ─── Additional internal types ────────────────────────────────────────────────

export interface PayoutSetting {
  readonly id?: string;
  readonly active?: boolean;
  readonly enabled?: boolean;
  readonly priority?: string;
  readonly transferInstrumentId?: string;
  readonly verificationStatus?: string;
}

export interface DisputeAttachment {
  readonly content?: string;
  readonly contentType?: string;
  readonly filename?: string;
  readonly id?: string;
}

export interface DisputeRecord {
  readonly id?: string;
  readonly amount?: Amount;
  readonly balanceAccountId?: string;
  readonly createdAt?: string;
  readonly reason?: string;
  readonly status?: string;
  readonly transferId?: string;
}

export interface DynamicOffer {
  readonly id?: string;
  readonly accountHolderId?: string;
  readonly amount?: Amount;
  readonly contractType?: string;
  readonly maxAmount?: Amount;
  readonly minAmount?: Amount;
  readonly thresholdAmount?: Amount;
}

export interface CapitalDisbursement {
  readonly id?: string;
  readonly amount?: Amount;
  readonly createdAt?: string;
  readonly grantId?: string;
  readonly status?: string;
}
