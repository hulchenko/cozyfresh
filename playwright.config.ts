import { defineConfig, devices } from "@playwright/test";
import { loadTestEnv } from "./tests/setup/load-env";

const PORT = 3100;
const BASE_URL = `http://localhost:${PORT}`;

// Explicit values win over anything Next would read from .env.local, so the
// app under test can never reach production data or send real email.
const appEnv = {
  ...loadTestEnv(),
  RESEND_BASE_URL: "http://127.0.0.1:4010",
  NEXT_PUBLIC_BASE_URL: BASE_URL,
  AUTH_URL: BASE_URL,
  NEXTAUTH_URL: BASE_URL,
  AUTH_TRUST_HOST: "true",
  NEXTAUTH_SECRET: loadTestEnv().AUTH_SECRET,
  // Vercel runs in UTC; the app must not depend on the machine's timezone.
  TZ: "UTC",
  // Tests never report events to Meta.
  META_CAPI_ACCESS_TOKEN: "",
};

export default defineConfig({
  testDir: "tests/e2e",
  testMatch: "**/*.spec.ts",
  globalSetup: "./tests/e2e/support/global-setup.ts",
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: BASE_URL,
    trace: "retain-on-failure",
    // Tests never reach Meta, so the Pixel cannot report their traffic.
    launchOptions: {
      args: [
        "--host-resolver-rules=MAP *.facebook.com ~NOTFOUND, MAP *.facebook.net ~NOTFOUND",
      ],
    },
  },
  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"] },
      testIgnore: "**/*.mobile.spec.ts",
    },
    {
      name: "mobile",
      use: { ...devices["Pixel 7"] },
      testMatch: "**/*.mobile.spec.ts",
    },
  ],
  webServer: {
    command: process.env.E2E_SKIP_BUILD
      ? `pnpm exec next start -p ${PORT}`
      : `pnpm build && pnpm exec next start -p ${PORT}`,
    url: BASE_URL,
    reuseExistingServer: false,
    timeout: 300_000,
    env: appEnv,
  },
});
