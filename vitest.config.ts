import { defineConfig } from "vitest/config";

// Unit tests for pure logic sit beside it in src; Playwright owns tests/e2e.
export default defineConfig({
  test: {
    include: ["src/**/*.test.ts"],
  },
});
