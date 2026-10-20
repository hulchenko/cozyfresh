const LOCAL_HOSTS = ["127.0.0.1", "localhost"];

export function assertSafeTestEnv(
  env: Record<string, string | undefined> = process.env
) {
  const url = env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  let host = "";
  try {
    host = new URL(url).hostname;
  } catch {
    // invalid or missing URL: host stays empty and fails below
  }
  if (!LOCAL_HOSTS.includes(host)) {
    throw new Error(
      `Test guard: NEXT_PUBLIC_SUPABASE_URL must point to 127.0.0.1 or localhost, got "${url}". Refusing to run against a non-local Supabase.`
    );
  }
  if (!(env.RESEND_API_KEY ?? "").startsWith("re_test_")) {
    throw new Error(
      'Test guard: RESEND_API_KEY must start with "re_test_". Refusing to run with a real Resend key.'
    );
  }
}

assertSafeTestEnv();
