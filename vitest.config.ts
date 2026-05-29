import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Run in Node environment (no browser shims needed)
    environment: "node",

    // Global setup — starts/stops MSW server for all test files
    setupFiles: ["./tests/setup.ts"],

    // Test file discovery
    include: ["tests/**/*.test.ts"],
    exclude: ["node_modules/**", "dist/**"],

    // Globals (describe, it, expect) — enabled so tests read cleanly
    globals: true,

    // Coverage via V8 (fastest, no instrumentation)
    coverage: {
      provider: "v8",
      include: ["src/**/*.ts"],
      exclude: ["src/**/*.d.ts", "src/**/index.ts"],
      reporter: ["text", "lcov", "html"],
      reportsDirectory: "./coverage",
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 70,
        statements: 80,
      },
    },

    // Retry flaky tests once in CI
    retry: process.env["CI"] === "true" ? 1 : 0,

    // Generous timeout — Adyen mock calls can be slow
    testTimeout: 15_000,
    hookTimeout: 10_000,

    // Print each test name
    reporter: process.env["CI"] === "true" ? ["verbose", "junit"] : ["verbose"],
    outputFile: process.env["CI"] === "true" ? "./test-results/junit.xml" : undefined,

    // Pool options — threads is fastest for pure Node tests
    pool: "threads",
    poolOptions: {
      threads: {
        singleThread: false,
        minThreads: 1,
        maxThreads: 4,
      },
    },

    // Clear mocks between tests automatically
    clearMocks: true,
    restoreMocks: true,
    mockReset: true,

    // Isolate each test file's module state
    isolate: true,

    // Type checking during test run
    typecheck: {
      tsconfig: "./tsconfig.json",
      enabled: false, // run separately via `tsc --noEmit` for speed
    },
  },

  // Resolve .js → .ts for Node16 ESM imports in source
  resolve: {
    conditions: ["node", "import", "module", "default"],
  },
});
