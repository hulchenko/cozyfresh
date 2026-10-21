import { createHash } from "node:crypto";
import { cookies, headers } from "next/headers";
import { COMPANY_URL, META_PIXEL_ID } from "@/lib/constants";
import { dialable } from "@/lib/phone";

const GRAPH_API_VERSION = "v26.0";
const TIMEOUT_MS = 2000;

const sha256 = (value: string) =>
  createHash("sha256").update(value).digest("hex");

type LeadEvent = {
  /** Shared with the browser Pixel event so Meta counts the Lead once. */
  eventId: string;
  email: string;
  phone: string;
};

/**
 * Reports a Lead to Meta from the server. Never throws: a tracking failure must
 * not fail a booking that was already saved.
 */
export async function sendLeadEvent({ eventId, email, phone }: LeadEvent) {
  const accessToken = process.env.META_CAPI_ACCESS_TOKEN;
  if (!accessToken || !META_PIXEL_ID) return;

  try {
    const [cookieStore, headerStore] = await Promise.all([
      cookies(),
      headers(),
    ]);

    const body = {
      data: [
        {
          event_name: "Lead",
          event_id: eventId,
          event_time: Math.floor(Date.now() / 1000),
          action_source: "website",
          event_source_url:
            headerStore.get("referer") ?? `${COMPANY_URL}/book-service`,
          user_data: {
            em: [sha256(email.trim().toLowerCase())],
            ph: [sha256(dialable(phone).replace(/\D/g, ""))],
            client_ip_address: headerStore
              .get("x-forwarded-for")
              ?.split(",")[0]
              .trim(),
            client_user_agent: headerStore.get("user-agent") ?? undefined,
            fbp: cookieStore.get("_fbp")?.value,
            fbc: cookieStore.get("_fbc")?.value,
          },
        },
      ],
      test_event_code: process.env.META_TEST_EVENT_CODE || undefined,
    };

    const response = await fetch(
      `https://graph.facebook.com/${GRAPH_API_VERSION}/${META_PIXEL_ID}/events?access_token=${accessToken}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      }
    );
    if (!response.ok) {
      console.error("[Meta CAPI] Lead rejected:", response.status);
    }
  } catch (error) {
    console.error(
      "[Meta CAPI] Could not send Lead:",
      error instanceof Error ? error.message : "unknown error"
    );
  }
}
