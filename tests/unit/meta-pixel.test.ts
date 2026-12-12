import { afterEach, describe, expect, it, vi } from "vitest";
import { trackContact, trackLead } from "@/lib/meta-pixel";

describe("meta pixel helpers", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("sends a Lead with the event id Meta uses to de-duplicate", () => {
    const fbq = vi.fn();
    vi.stubGlobal("window", { fbq });
    trackLead("evt-123");
    expect(fbq).toHaveBeenCalledExactlyOnceWith(
      "track",
      "Lead",
      {},
      { eventID: "evt-123" }
    );
  });

  it.each(["messenger", "sms", "form"] as const)(
    "sends a Contact event for %s",
    (method) => {
      const fbq = vi.fn();
      vi.stubGlobal("window", { fbq });
      trackContact(method);
      expect(fbq).toHaveBeenCalledExactlyOnceWith("track", "Contact", {
        method,
      });
    }
  );

  it("does nothing when the pixel is blocked or not loaded", () => {
    vi.stubGlobal("window", {});
    expect(() => trackLead("evt-1")).not.toThrow();
    expect(() => trackContact("sms")).not.toThrow();
  });
});
