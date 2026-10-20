import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { authConfig } from "@/lib/auth.config";
import { countHits } from "@/lib/rate-limit";
import { getTestDb, truncateAll } from "../setup/db";

const USER = process.env.ADMIN_USERNAME!;
const PASSWORD = process.env.ADMIN_PASSWORD!;
const BUCKET = "admin-login";

type Authorize = (
  credentials: Partial<Record<string, unknown>> | undefined
) => Promise<unknown>;
const provider = authConfig.providers[0] as unknown as {
  options?: { authorize?: Authorize };
  authorize: Authorize;
};
const authorize: Authorize = (credentials) =>
  (provider.options?.authorize ?? provider.authorize)(credentials);

const login = (username: unknown, password: unknown) =>
  authorize({ username, password });
const fail = (n: number) =>
  Promise.all(Array.from({ length: n }, () => login(USER, "wrong")));

async function ageAllHits(seconds: number) {
  const created_at = new Date(Date.now() - seconds * 1000).toISOString();
  const { error } = await getTestDb()
    .from("rate_limit_hits")
    .update({ created_at })
    .eq("bucket", BUCKET);
  if (error) throw new Error(error.message);
}

beforeEach(truncateAll);
afterEach(() => vi.unstubAllEnvs());

describe("AU-01 / AU-02 credentials", () => {
  it("accepts the right username and password", async () => {
    expect(await login(USER, PASSWORD)).toMatchObject({ name: "Admin" });
  });

  it.each([
    ["wrong password", USER, "wrong"],
    ["wrong username", "someone", PASSWORD],
    ["both wrong", "someone", "wrong"],
    ["empty strings", "", ""],
    ["missing", undefined, undefined],
    ["null", null, null],
    ["numbers", 1, 2],
    ["right password in the username field", PASSWORD, USER],
    ["password with a trailing space", USER, `${PASSWORD} `],
    ["different case", USER.toUpperCase(), PASSWORD],
  ])("rejects %s", async (_label, username, password) => {
    expect(await login(username, password)).toBeNull();
  });

  it("rejects everything when no credentials were passed at all", async () => {
    expect(await authorize(undefined)).toBeNull();
  });

  it.each([
    ["both unset", undefined, undefined],
    ["both empty", "", ""],
    ["only the username set", USER, undefined],
  ])(
    "AU-02 with env %s, empty credentials never log in",
    async (_label, user, password) => {
      for (const [key, value] of [
        ["ADMIN_USERNAME", user],
        ["ADMIN_PASSWORD", password],
      ] as const) {
        if (value === undefined) vi.stubEnv(key, undefined as never);
        else vi.stubEnv(key, value);
      }
      expect(await login(undefined, undefined)).toBeNull();
      expect(await login("", "")).toBeNull();
      expect(await login(USER, PASSWORD)).toBeNull();
    }
  );
});

describe("AU-03 / AU-04 / AU-05 lockout after five failures in fifteen minutes", () => {
  it("four failures do not lock, and a success clears the count", async () => {
    await fail(4);
    expect(await login(USER, PASSWORD)).toMatchObject({ name: "Admin" });
    expect(await countHits(BUCKET, 900)).toBe(0);
    await fail(4);
    expect(await login(USER, PASSWORD)).toMatchObject({ name: "Admin" });
  });

  it("the fifth failure locks, and then even the right password is refused", async () => {
    await fail(5);
    expect(await login(USER, PASSWORD)).toBeNull();
    expect(await login(USER, "wrong")).toBeNull();
  });

  it("attempts made while locked do not extend the lockout", async () => {
    await fail(5);
    for (let i = 0; i < 3; i++) await login(USER, PASSWORD);
    expect(await countHits(BUCKET, 900)).toBe(5);
  });

  it("works again once the failures are older than fifteen minutes", async () => {
    await fail(5);
    await ageAllHits(16 * 60);
    expect(await login(USER, PASSWORD)).toMatchObject({ name: "Admin" });
  });

  it("failures older than the window do not count toward a new lockout", async () => {
    await fail(4);
    await ageAllHits(16 * 60);
    await fail(1);
    expect(await login(USER, PASSWORD)).toMatchObject({ name: "Admin" });
  });

  it("ten parallel wrong guesses still leave the lock in place and the right password refused", async () => {
    await fail(10);
    expect(await login(USER, PASSWORD)).toBeNull();
  });
});

describe("AU-12 hostile input", () => {
  it.each([
    ["SQL", "' OR '1'='1' --", "' OR '1'='1' --"],
    ["script", "<script>alert(1)</script>", "<script>alert(1)</script>"],
    ["10 KB", "a".repeat(10_000), "b".repeat(10_000)],
    ["null bytes", "admin\u0000", `${PASSWORD}\u0000`],
    ["unicode", "💥", "💥"],
  ])("%s is rejected without throwing", async (_label, username, password) => {
    expect(await login(username, password)).toBeNull();
  });
});
