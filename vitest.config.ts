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
    setupFiles: ["tests/setup/index.ts"],
    fileParallelism: false,
    server: { deps: { inline: [/next-auth/, /@auth\/core/] } },
    env: loadTestEnv(),
  },
});
