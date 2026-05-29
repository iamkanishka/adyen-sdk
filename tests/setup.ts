/**
 * Vitest global test setup.
 * Starts the MSW server before all tests and tears it down after.
 */
import { afterAll, afterEach, beforeAll } from "vitest";

import { server } from "./mocks/server.js";

beforeAll(() => {
  server.listen({ onUnhandledRequest: "error" });
});
afterEach(() => {
  server.resetHandlers();
});
afterAll(() => {
  server.close();
});
