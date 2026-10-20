import { getServerSupabaseClient } from "./supabase-client";

export const LOGIN_LIMIT = {
  bucket: "admin-login",
  max: 5,
  windowSeconds: 15 * 60,
} as const;

export const CONTACT_LIMIT = {
  max: 3,
  windowSeconds: 60 * 60,
} as const;

async function call(fn: string, args: Record<string, unknown>) {
  const { data, error } = await getServerSupabaseClient().rpc(
    fn,
    args as never
  );
  if (error) throw new Error(`Rate limit ${fn} failed: ${error.message}`);
  return data;
}

/** Hits in the bucket during the last `windowSeconds`, by the database clock. */
export async function countHits(
  bucket: string,
  windowSeconds: number
): Promise<number> {
  return Number(
    await call("rate_limit_count", {
      p_bucket: bucket,
      p_window_seconds: windowSeconds,
    })
  );
}

export async function recordHit(bucket: string): Promise<void> {
  await call("rate_limit_hit", { p_bucket: bucket });
}

export async function clearHits(bucket: string): Promise<void> {
  await call("rate_limit_clear", { p_bucket: bucket });
}
