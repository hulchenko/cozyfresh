import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const TABLES = [
  "bookings",
  "manual_day_blocks",
  "keepalive",
  "rate_limit_hits",
] as const;
const NIL_UUID = "00000000-0000-0000-0000-000000000000";

let client: SupabaseClient | undefined;

export function getTestDb() {
  client ??= createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
  return client;
}

export async function truncateAll() {
  const db = getTestDb();
  for (const table of TABLES) {
    const { error } = await db.from(table).delete().neq("id", NIL_UUID);
    if (error) throw new Error(`truncate ${table}: ${error.message}`);
  }
}
