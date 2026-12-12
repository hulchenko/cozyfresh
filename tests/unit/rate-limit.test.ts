import { beforeEach, describe, expect, it, vi } from "vitest";

const rpc = vi.fn();
vi.mock("@/lib/supabase-client", () => ({
  getServerSupabaseClient: () => ({ rpc }),
}));

import {
  CONTACT_LIMIT,
  LOGIN_LIMIT,
  clearHits,
  countHits,
  recordHit,
} from "@/lib/rate-limit";

describe("rate limit helpers", () => {
  beforeEach(() => {
    rpc.mockReset();
    rpc.mockResolvedValue({ data: null, error: null });
  });

  it("locks the admin login after 5 failures in 15 minutes", () => {
    expect(LOGIN_LIMIT).toEqual({
      bucket: "admin-login",
      max: 5,
      windowSeconds: 900,
    });
  });

  it("allows 3 contact messages per hour", () => {
    expect(CONTACT_LIMIT).toEqual({ max: 3, windowSeconds: 3600 });
  });

  it("counts hits through the database clock function", async () => {
    rpc.mockResolvedValue({ data: 4, error: null });
    await expect(countHits("b", 60)).resolves.toBe(4);
    expect(rpc).toHaveBeenCalledWith("rate_limit_count", {
      p_bucket: "b",
      p_window_seconds: 60,
    });
  });

  it("converts a string count from the database to a number", async () => {
    rpc.mockResolvedValue({ data: "7", error: null });
    await expect(countHits("b", 60)).resolves.toBe(7);
  });

  it("records a hit in the given bucket", async () => {
    await recordHit("contact");
    expect(rpc).toHaveBeenCalledExactlyOnceWith("rate_limit_hit", {
      p_bucket: "contact",
    });
  });

  it("clears a bucket", async () => {
    await clearHits("admin-login");
    expect(rpc).toHaveBeenCalledExactlyOnceWith("rate_limit_clear", {
      p_bucket: "admin-login",
    });
  });

  it.each([
    ["countHits", () => countHits("b", 60), "rate_limit_count"],
    ["recordHit", () => recordHit("b"), "rate_limit_hit"],
    ["clearHits", () => clearHits("b"), "rate_limit_clear"],
  ])(
    "%s throws, naming the function, when the database fails",
    async (_n, run, fn) => {
      rpc.mockResolvedValue({ data: null, error: { message: "boom" } });
      await expect(run()).rejects.toThrow(`Rate limit ${fn} failed: boom`);
    }
  );
});
