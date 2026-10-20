import { loadTestEnv } from "./load-env";

/** Fails fast, with the fix, when the local database the tests need is not running. */
export default async function globalSetup() {
  if (process.env.SKIP_DB) return;
  const { NEXT_PUBLIC_SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: key } =
    loadTestEnv();
  try {
    const response = await fetch(`${url}/rest/v1/`, {
      headers: { apikey: key, authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(3000),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
  } catch (error) {
    throw new Error(
      `Local Supabase is not reachable at ${url} (${(error as Error).message}).\nStart Docker, then run: pnpm db:start`
    );
  }
}
