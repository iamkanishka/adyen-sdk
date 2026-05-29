import { createHmac, timingSafeEqual } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";

import type {
  NotificationItem,
  WebhookPayload,
  WebhookEventCode,
} from "../adyen-api-types.js";
import { AdyenError } from "../types.js";

// Re-export for consumers of this module
export type { NotificationItem, WebhookPayload, WebhookEventCode };

export type EventHandler = (eventCode: string, item: NotificationItem) => Promise<void> | void;

export interface WebhookHandlerOptions {
  /** HMAC key for signature validation. */
  readonly hmacKey: string;
  /** Your event handler function. */
  readonly handler: EventHandler;
  /** Set false in development only. Default: true. */
  readonly validateHmac?: boolean;
}

// ─── HMAC ────────────────────────────────────────────────────────────────────

/**
 * Build the signing string from a notification item.
 * Fields: pspReference:originalReference:merchantAccountCode:merchantReference:value:currency:eventCode:success
 */
function buildSigningString(item: NotificationItem): string {
  return [
    item.pspReference,
    item.originalReference ?? "",
    item.merchantAccountCode,
    item.merchantReference,
    String(item.amount.value),
    item.amount.currency,
    item.eventCode,
    item.success,
  ].join(":");
}

/**
 * Compute the HMAC-SHA256 signature for a notification item.
 * Returns the base64-encoded signature.
 */
export function computeHmac(item: NotificationItem, hmacKey: string): string {
  const keyBytes = Buffer.from(hmacKey, "hex");
  const data = buildSigningString(item);
  return createHmac("sha256", keyBytes).update(data, "utf8").digest("base64");
}

/**
 * Validate the HMAC signature on a standard notification item.
 * Uses constant-time comparison to prevent timing attacks.
 */
export function validateHmac(item: NotificationItem, hmacKey: string): boolean {
  const received = item.additionalData?.hmacSignature;
  if (!received) {
    return false;
  }

  const expected = computeHmac(item, hmacKey);

  const a = Buffer.from(expected, "base64");
  const b = Buffer.from(received, "base64");

  if (a.length !== b.length) {
    return false;
  }
  return timingSafeEqual(a, b);
}

/**
 * Validate a Balance Platform webhook where the full raw body is signed.
 */
export function validateBalancePlatformHmac(
  rawBody: string,
  receivedHmac: string,
  hmacKey: string,
): boolean {
  const keyBytes = Buffer.from(hmacKey, "hex");
  const expected = createHmac("sha256", keyBytes).update(rawBody, "utf8").digest("base64");
  const a = Buffer.from(expected, "base64");
  const b = Buffer.from(receivedHmac, "base64");
  if (a.length !== b.length) {
    return false;
  }
  return timingSafeEqual(a, b);
}

// ─── Dispatcher ──────────────────────────────────────────────────────────────

/**
 * Parse a raw webhook body string into a typed WebhookPayload.
 */
export function parseWebhookBody(rawBody: string): WebhookPayload {
  try {
    return JSON.parse(rawBody) as WebhookPayload;
  } catch {
    throw AdyenError.webhookValidation("Invalid JSON body");
  }
}

/**
 * Validate all HMAC signatures in a parsed payload.
 * Throws AdyenError if any item has an invalid signature.
 */
export function validateAllHmac(payload: WebhookPayload, hmacKey: string): void {
  for (const { NotificationRequestItem: item } of payload.notificationItems) {
    if (!validateHmac(item, hmacKey)) {
      throw AdyenError.webhookValidation(
        `HMAC validation failed for event ${item.eventCode} / PSP ${item.pspReference}`,
      );
    }
  }
}

/**
 * Dispatch all notification items in a payload to the event handler.
 * Handler exceptions are caught and logged — dispatch continues.
 */
export async function dispatch(payload: WebhookPayload, handler: EventHandler): Promise<void> {
  for (const { NotificationRequestItem: item } of payload.notificationItems) {
    try {
      await handler(item.eventCode, item);
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : String(e);
      // eslint-disable-next-line no-console
      console.error(`[adyen-client] Webhook handler threw for event ${item.eventCode}: ${message}`);
    }
  }
}

/**
 * Full pipeline: parse → validate HMAC → dispatch.
 * Returns `"[accepted]"` on success; throws `AdyenError` on validation failure.
 */
export async function process(rawBody: string, opts: WebhookHandlerOptions): Promise<string> {
  const payload = parseWebhookBody(rawBody);

  if (opts.validateHmac !== false) {
    validateAllHmac(payload, opts.hmacKey);
  }

  await dispatch(payload, opts.handler);
  return "[accepted]";
}

// ─── Node.js HTTP middleware ─────────────────────────────────────────────────

/**
 * Express/Connect-style middleware for Adyen webhooks.
 *
 * @example
 * ```ts
 * import express from "express";
 * import { createWebhookMiddleware } from "adyen-client/webhooks";
 *
 * const app = express();
 *
 * app.post(
 *   "/webhooks/adyen",
 *   createWebhookMiddleware({
 *     hmacKey: process.env.ADYEN_HMAC_KEY!,
 *     handler: async (eventCode, item) => {
 *       if (eventCode === "AUTHORISATION" && item.success === "true") {
 *         await Orders.markPaid(item.merchantReference, item.pspReference);
 *       }
 *     },
 *   }),
 * );
 * ```
 */
export function createWebhookMiddleware(opts: WebhookHandlerOptions) {
  return async (
    req: IncomingMessage & { body?: unknown },
    res: ServerResponse,
    next?: (err?: unknown) => void,
  ): Promise<void> => {
    try {
      // Collect raw body chunks
      const rawBody = await readRawBody(req);

      const response = await process(rawBody, opts);

      res.setHeader("Content-Type", "application/json");
      res.writeHead(200);
      res.end(JSON.stringify({ notificationResponse: response }));
    } catch (e: unknown) {
      if (e instanceof AdyenError && e.type === "webhook_validation_error") {
        // eslint-disable-next-line no-console
        console.warn(`[adyen-client] Webhook rejected: ${e.message}`);
        res.setHeader("Content-Type", "application/json");
        res.writeHead(401);
        res.end(JSON.stringify({ error: e.message }));
        return;
      }

      if (next) {
        next(e);
      } else {
        res.writeHead(500);
        res.end(JSON.stringify({ error: "Internal server error" }));
      }
    }
  };
}

function readRawBody(req: IncomingMessage & { body?: unknown }): Promise<string> {
  // If a body parser already ran and stored body as a string, use it
  if (typeof req.body === "string") {
    return Promise.resolve(req.body);
  }

  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on("data", (chunk: Buffer) => chunks.push(chunk));
    req.on("end", () => {
      resolve(Buffer.concat(chunks).toString("utf8"));
    });
    req.on("error", reject);
  });
}

// ─── Webhook event code constants ────────────────────────────────────────────

/** Standard Adyen webhook event codes. */
export const EventCode = {
  // Standard
  AUTHORISATION: "AUTHORISATION",
  AUTHORISATION_ADJUSTMENT: "AUTHORISATION_ADJUSTMENT",
  CANCELLATION: "CANCELLATION",
  CANCEL_OR_REFUND: "CANCEL_OR_REFUND",
  CAPTURE: "CAPTURE",
  CAPTURE_FAILED: "CAPTURE_FAILED",
  EXPIRE: "EXPIRE",
  ORDER_CLOSED: "ORDER_CLOSED",
  ORDER_OPENED: "ORDER_OPENED",
  REFUND: "REFUND",
  REFUNDED_REVERSED: "REFUNDED_REVERSED",
  REFUND_FAILED: "REFUND_FAILED",
  REFUND_WITH_DATA: "REFUND_WITH_DATA",
  REPORT_AVAILABLE: "REPORT_AVAILABLE",
  TECHNICAL_CANCEL: "TECHNICAL_CANCEL",
  VOID_PENDING_REFUND: "VOID_PENDING_REFUND",
  // Dispute
  CHARGEBACK: "CHARGEBACK",
  CHARGEBACK_REVERSED: "CHARGEBACK_REVERSED",
  DISPUTE_DEFENSE_PERIOD_ENDED: "DISPUTE_DEFENSE_PERIOD_ENDED",
  INFORMATION_SUPPLIED: "INFORMATION_SUPPLIED",
  ISSUER_COMMENTS: "ISSUER_COMMENTS",
  ISSUER_RESPONSE_TIMEFRAME_EXPIRED: "ISSUER_RESPONSE_TIMEFRAME_EXPIRED",
  NOTIFICATION_OF_CHARGEBACK: "NOTIFICATION_OF_CHARGEBACK",
  NOTIFICATION_OF_FRAUD: "NOTIFICATION_OF_FRAUD",
  PREARBITRATION_ACCEPTED: "PREARBITRATION_ACCEPTED",
  PREARBITRATION_DECLINED: "PREARBITRATION_DECLINED",
  PREARBITRATION_ISSUER_WITHDRAWN: "PREARBITRATION_ISSUER_WITHDRAWN",
  PREARBITRATION_LOST: "PREARBITRATION_LOST",
  PREARBITRATION_OPEN: "PREARBITRATION_OPEN",
  PREARBITRATION_WON: "PREARBITRATION_WON",
  REQUEST_FOR_INFORMATION: "REQUEST_FOR_INFORMATION",
  SCHEME_ARBITRATION: "SCHEME_ARBITRATION",
  SECOND_CHARGEBACK: "SECOND_CHARGEBACK",
  // Additional config
  AUTORESCUE: "AUTORESCUE",
  CANCEL_AUTORESCUE: "CANCEL_AUTORESCUE",
  MANUAL_REVIEW_ACCEPT: "MANUAL_REVIEW_ACCEPT",
  MANUAL_REVIEW_REJECT: "MANUAL_REVIEW_REJECT",
  OFFER_CLOSED: "OFFER_CLOSED",
  POSTPONED_REFUND: "POSTPONED_REFUND",
  RECURRING_CONTRACT: "RECURRING_CONTRACT",
  // Payout (deprecated)
  PAIDOUT_REVERSED: "PAIDOUT_REVERSED",
  PAYOUT_DECLINE: "PAYOUT_DECLINE",
  PAYOUT_EXPIRE: "PAYOUT_EXPIRE",
  PAYOUT_THIRDPARTY: "PAYOUT_THIRDPARTY",
  // Other
  ACH_NOTIFICATION_OF_CHANGE: "ACH_NOTIFICATION_OF_CHANGE",
  DIRECT_DEBIT_NOTICE_OF_CHANGE_NOTIFICATION: "DIRECT_DEBIT_NOTICE_OF_CHANGE_NOTIFICATION",
} as const;

export type EventCodeValue = (typeof EventCode)[keyof typeof EventCode];
