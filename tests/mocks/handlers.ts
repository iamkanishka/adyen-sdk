/**
 * Typed MSW handler helpers.
 * Import these in test files instead of importing from msw directly,
 * so the abstraction layer is in one place if MSW's API changes.
 */
import { http, HttpResponse } from "msw";

export { http, HttpResponse };

/** Convenience: return a JSON 200 response. */
export function jsonOk(body: Record<string, unknown> | unknown[]): Response {
  return HttpResponse.json(body, { status: 200 });
}

/** Convenience: return a JSON error response. */
export function jsonError(status: number, body: Record<string, unknown>): Response {
  return HttpResponse.json(body, { status });
}

/** Convenience: return a 204 No Content. */
export function noContent(): Response {
  return new HttpResponse(null, { status: 204 });
}
