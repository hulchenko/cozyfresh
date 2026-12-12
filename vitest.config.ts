import path from "node:path";
import { defineConfig } from "vitest/config";
import { loadTestEnv } from "./tests/setup/load-env";

export default defineConfig({
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.{ts,tsx}"],
    passWithNoTests: true,
    globalSetup: ["tests/setup/global.ts"],
    setupFiles: ["tests/setup/index.ts", "tests/setup/dom.ts"],
    fileParallelism: false,
    server: { deps: { inline: [/next-auth/, /@auth\/core/] } },
    env: loadTestEnv(),
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}"],
      thresholds: {
        // Raised by local `pnpm test:coverage` runs whenever coverage goes up; never lowered by hand.
        // CI only checks, so a passing run never edits the checked-out config.
        autoUpdate: process.env.CI
          ? false
          : (newThreshold) => Math.floor(newThreshold),
        statements: 79,
        branches: 82,
        functions: 74,
        lines: 79,
      },
    },
  },
});
