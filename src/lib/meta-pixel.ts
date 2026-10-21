declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

export type ContactMethod = "messenger" | "sms" | "form";

/**
 * `eventId` must equal the `event_id` of the matching server event, so Meta
 * counts the Lead once.
 */
export function trackLead(eventId: string) {
  window.fbq?.("track", "Lead", {}, { eventID: eventId });
}

export function trackContact(method: ContactMethod) {
  window.fbq?.("track", "Contact", { method });
}
