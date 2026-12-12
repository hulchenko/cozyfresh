import { afterEach, describe, expect, it, vi } from "vitest";

async function loadConfig() {
  vi.resetModules();
  return import("@/lib/email-config");
}

describe("email config", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("falls back to the business addresses when no env is set", async () => {
    vi.stubEnv("EMAIL_FROM", undefined as never);
    vi.stubEnv("ADMIN_EMAIL", undefined as never);
    const { FROM_EMAIL, ADMIN_EMAIL } = await loadConfig();
    expect(FROM_EMAIL).toBe("CozyFresh <admin@cozyfresh.ca>");
    expect(ADMIN_EMAIL).toBe("madebycozyfresh@gmail.com");
  });

  it("prefers the env values", async () => {
    vi.stubEnv("EMAIL_FROM", "Test <test@example.com>");
    vi.stubEnv("ADMIN_EMAIL", "owner@example.com");
    const { FROM_EMAIL, ADMIN_EMAIL } = await loadConfig();
    expect(FROM_EMAIL).toBe("Test <test@example.com>");
    expect(ADMIN_EMAIL).toBe("owner@example.com");
  });

  it("gives every email its own reference id so Gmail never merges threads", async () => {
    const { uniqueEmailHeaders } = await loadConfig();
    const first = uniqueEmailHeaders()["X-Entity-Ref-ID"];
    const second = uniqueEmailHeaders()["X-Entity-Ref-ID"];
    expect(first).toMatch(/^[0-9a-f-]{36}$/);
    expect(second).not.toBe(first);
  });
});
