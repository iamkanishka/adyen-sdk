# Changelog

## [1.0.0] — 2026-05-14

### Added
- Full Adyen API coverage: Checkout, BinLookup, Disputes, Recurring, Payout, Terminal,
  CloudDevice, SoftPOS, PaymentsApp, Management (all sub-areas), Balance Platform,
  Transfers, Capital, Legal Entity, FX, Open Banking, Classic Payments, Classic Platforms
- Webhook HMAC-SHA256 validation with constant-time comparison
- Express/Node.js middleware via `createWebhookMiddleware`
- Discriminated union `Result<T>` return type — no exceptions
- Automatic retry with exponential backoff on 429 / 5xx
- Circuit breaker (closed → open → half-open)
- Token-bucket rate limiter (100 req/s, burst 200)
- Telemetry events with PCI-field redaction
- Auto-generated `Idempotency-Key` on every POST
- ESM publish
- 196 passing tests
