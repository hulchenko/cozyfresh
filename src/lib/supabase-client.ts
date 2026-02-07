import { createClient } from "@supabase/supabase-js";
import { Database } from "@/types/database";

// Environment variables
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl) {
  throw new Error("Missing env.NEXT_PUBLIC_SUPABASE_URL");
}

if (!supabaseAnonKey) {
  throw new Error("Missing env.NEXT_PUBLIC_SUPABASE_ANON_KEY");
}

/**
 * Client-side Supabase client
 * Uses anon key for public operations
 * Safe to use in browser/client components
 */
export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: false,
  },
});

/**
 * Server-side Supabase client with elevated permissions
 * Uses service role key for admin operations
 * ONLY use in API routes and server components
 *
 * @throws Error if SUPABASE_SERVICE_ROLE_KEY is not set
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

/**
 * Check if we're running on the server
 */
export const isServer = typeof window === "undefined";

/**
 * Get the appropriate Supabase client based on environment
 * @returns Server client if on server, regular client if on client
 */
export const getSupabaseClient = () => {
  if (isServer && supabaseServiceKey) {
    return getServerSupabaseClient();
  }
  return supabase;
};
