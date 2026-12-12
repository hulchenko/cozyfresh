import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const createClient = vi.hoisted(() => vi.fn());
vi.mock("@supabase/supabase-js", () => ({ createClient }));

const load = () => import("@/lib/supabase-client");

beforeEach(() => {
  vi.resetModules();
  createClient.mockReset();
  createClient.mockReturnValue({ marker: "client" });
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("getServerSupabaseClient", () => {
  it("creates a client with the service key and no stored session", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://db.test");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "service-key");
    const { getServerSupabaseClient } = await load();

    expect(getServerSupabaseClient()).toEqual({ marker: "client" });
    expect(createClient).toHaveBeenCalledWith("http://db.test", "service-key", {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  });

  it("throws when the service key is missing", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://db.test");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "");
    const { getServerSupabaseClient } = await load();

    expect(() => getServerSupabaseClient()).toThrow(
      /Missing env.SUPABASE_SERVICE_ROLE_KEY/
    );
    expect(createClient).not.toHaveBeenCalled();
  });

  it("fails on import when the project URL is missing", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");

    await expect(load()).rejects.toThrow(
      /Missing env.NEXT_PUBLIC_SUPABASE_URL/
    );
  });
});
