import { createHash } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.hoisted(() => {
  process.env.NEXT_PUBLIC_META_PIXEL_ID = "1640922827697134";
});

const BROWSER_HEADERS = {
  referer: "https://www.cozyfresh.ca/book-service?utm_source=fb",
  "x-forwarded-for": "203.0.113.7, 10.0.0.1",
  "user-agent": "TestAgent/1.0",
};
const request = vi.hoisted(() => ({
  headers: {} as Record<string, string>,
}));

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) =>
      ({ _fbp: { value: "fb.1.123.456" }, _fbc: { value: "fb.1.123.abc" } })[
        name
      ],
  }),
  headers: async () => new Headers(request.headers),
}));

import { sendLeadEvent } from "@/lib/meta-capi";

const hash = (value: string) =>
  createHash("sha256").update(value).digest("hex");

const lead = {
  eventId: "token-123",
  email: "  Anna@Example.COM ",
  phone: "(403) 555-0199",
};

const fetchMock = vi.fn();

beforeEach(() => {
  request.headers = BROWSER_HEADERS;
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockResolvedValue({ ok: true, status: 200 });
  vi.stubEnv("META_CAPI_ACCESS_TOKEN", "secret-token");
  vi.stubEnv("META_TEST_EVENT_CODE", "");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

const sentBody = () => JSON.parse(fetchMock.mock.calls[0][1].body);

describe("sendLeadEvent", () => {
  it("sends a Lead with the shared event id and hashed contact details", async () => {
    await sendLeadEvent(lead);

    const [url] = fetchMock.mock.calls[0];
    expect(url).toContain("/1640922827697134/events?access_token=secret-token");
    const [event] = sentBody().data;
    expect(event).toMatchObject({
      event_name: "Lead",
      event_id: "token-123",
      action_source: "website",
      event_source_url: "https://www.cozyfresh.ca/book-service?utm_source=fb",
      user_data: {
        em: [hash("anna@example.com")],
        ph: [hash("14035550199")],
        client_ip_address: "203.0.113.7",
        client_user_agent: "TestAgent/1.0",
        fbp: "fb.1.123.456",
        fbc: "fb.1.123.abc",
      },
    });
    expect(JSON.stringify(event)).not.toContain("example.com");
  });

  it("includes the test event code only when it is set", async () => {
    await sendLeadEvent(lead);
    expect(sentBody()).not.toHaveProperty("test_event_code");

    vi.stubEnv("META_TEST_EVENT_CODE", "TEST123");
    fetchMock.mockClear();
    await sendLeadEvent(lead);
    expect(sentBody().test_event_code).toBe("TEST123");
  });

  it("does nothing without an access token", async () => {
    vi.stubEnv("META_CAPI_ACCESS_TOKEN", "");
    await sendLeadEvent(lead);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("does nothing without a Pixel ID", async () => {
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_META_PIXEL_ID", "");
    const { sendLeadEvent: send } = await import("@/lib/meta-capi");
    await send(lead);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("never throws when Meta is unreachable or rejects the event", async () => {
    const errorLog = vi.spyOn(console, "error").mockImplementation(() => {});

    fetchMock.mockRejectedValueOnce(new Error("network down"));
    await expect(sendLeadEvent(lead)).resolves.toBeUndefined();

    fetchMock.mockResolvedValueOnce({ ok: false, status: 400 });
    await expect(sendLeadEvent(lead)).resolves.toBeUndefined();

    expect(errorLog).toHaveBeenCalledTimes(2);
    expect(JSON.stringify(errorLog.mock.calls)).not.toContain("secret-token");
  });

  it("falls back to the booking page and leaves out browser details it never got", async () => {
    request.headers = {};
    await sendLeadEvent(lead);

    const [event] = sentBody().data;
    expect(event.event_source_url).toBe(
      "https://www.cozyfresh.ca/book-service"
    );
    expect(event.user_data).not.toHaveProperty("client_ip_address");
    expect(event.user_data).not.toHaveProperty("client_user_agent");
  });

  it("logs a plain reason when something other than an Error is thrown", async () => {
    const errorLog = vi.spyOn(console, "error").mockImplementation(() => {});
    fetchMock.mockRejectedValueOnce("socket hang up");

    await expect(sendLeadEvent(lead)).resolves.toBeUndefined();
    expect(errorLog).toHaveBeenCalledWith(
      "[Meta CAPI] Could not send Lead:",
      "unknown error"
    );
  });
});
