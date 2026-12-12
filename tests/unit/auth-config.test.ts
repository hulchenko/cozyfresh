import { beforeEach, describe, expect, it, vi } from "vitest";

const countHits = vi.fn();
const recordHit = vi.fn();
const clearHits = vi.fn();
vi.mock("@/lib/rate-limit", () => ({
  LOGIN_LIMIT: { bucket: "admin-login", max: 5, windowSeconds: 900 },
  countHits: (...args: unknown[]) => countHits(...args),
  recordHit: (...args: unknown[]) => recordHit(...args),
  clearHits: (...args: unknown[]) => clearHits(...args),
}));

import { authConfig } from "@/lib/auth.config";

type Authorize = (
  credentials: Partial<Record<"username" | "password", unknown>> | undefined
) => Promise<unknown>;

const provider = authConfig.providers[0] as unknown as {
  options: { authorize: Authorize };
};
const authorize = provider.options.authorize;

describe("admin authorize", () => {
  beforeEach(() => {
    vi.stubEnv("ADMIN_USERNAME", "admin");
    vi.stubEnv("ADMIN_PASSWORD", "hunter2");
    countHits.mockReset().mockResolvedValue(0);
    recordHit.mockReset().mockResolvedValue(undefined);
    clearHits.mockReset().mockResolvedValue(undefined);
  });

  it("signs in the right credentials and clears earlier failures", async () => {
    const user = await authorize({ username: "admin", password: "hunter2" });
    expect(user).toMatchObject({ id: "1", name: "Admin" });
    expect(clearHits).toHaveBeenCalledExactlyOnceWith("admin-login");
    expect(recordHit).not.toHaveBeenCalled();
  });

  it.each([
    ["a wrong password", { username: "admin", password: "nope" }],
    ["a wrong username", { username: "root", password: "hunter2" }],
    ["both wrong", { username: "root", password: "nope" }],
    ["empty strings", { username: "", password: "" }],
  ])("refuses %s and records a failed attempt", async (_n, credentials) => {
    expect(await authorize(credentials)).toBeNull();
    expect(recordHit).toHaveBeenCalledExactlyOnceWith("admin-login");
    expect(clearHits).not.toHaveBeenCalled();
  });

  it.each([
    ["no credentials", undefined],
    ["a missing password", { username: "admin" }],
    ["a missing username", { password: "hunter2" }],
    ["non-string values", { username: 1, password: { a: 1 } }],
  ])("refuses %s without touching the rate limit", async (_n, credentials) => {
    expect(await authorize(credentials)).toBeNull();
    expect(countHits).not.toHaveBeenCalled();
    expect(recordHit).not.toHaveBeenCalled();
  });

  it.each([
    ["username", "ADMIN_USERNAME"],
    ["password", "ADMIN_PASSWORD"],
  ])(
    "refuses everyone when the admin %s is not configured",
    async (_n, key) => {
      vi.stubEnv(key, "");
      expect(
        await authorize({ username: "admin", password: "hunter2" })
      ).toBeNull();
    }
  );

  it("refuses correct credentials once locked out, without extending the lockout", async () => {
    countHits.mockResolvedValue(5);
    expect(
      await authorize({ username: "admin", password: "hunter2" })
    ).toBeNull();
    expect(countHits).toHaveBeenCalledWith("admin-login", 900);
    expect(recordHit).not.toHaveBeenCalled();
    expect(clearHits).not.toHaveBeenCalled();
  });

  it("still allows a login at one failure below the limit", async () => {
    countHits.mockResolvedValue(4);
    expect(
      await authorize({ username: "admin", password: "hunter2" })
    ).not.toBeNull();
  });

  it("points sign-in at the admin login page with a JWT session", () => {
    expect(authConfig.pages.signIn).toBe("/admin/login");
    expect(authConfig.session.strategy).toBe("jwt");
  });
});
