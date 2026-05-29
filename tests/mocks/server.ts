/**
 * MSW (Mock Service Worker) Node server for intercepting fetch() calls in tests.
 * Handlers are registered per test file via server.use(...) for isolation.
 */
import { setupServer } from "msw/node";

// Start with no default handlers — each test registers its own
export const server = setupServer();
