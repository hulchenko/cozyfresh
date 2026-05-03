import { createClient } from "@supabase/supabase-js";
import { Database } from "@/types/database";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl) {
  throw new Error("Missing env.NEXT_PUBLIC_SUPABASE_URL");
}

/**
 * Server-side Supabase client with elevated permissions.
 * Uses the service role key for admin operations.
 * Only use in API routes and server components.
 */
export const getServerSupabaseClient = () => {
  if (!supabaseServiceKey) {
    throw new Error(
      "Missing env.SUPABASE_SERVICE_ROLE_KEY - required for server operations"
    );
  }

  return createClient<Database>(supabaseUrl, supabaseServiceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
};
