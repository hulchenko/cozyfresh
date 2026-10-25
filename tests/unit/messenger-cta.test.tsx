import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MessengerCta } from "@/components/MessengerCta";
import { SOCIAL_LINKS } from "@/lib/constants";

const html = renderToStaticMarkup(<MessengerCta />);

describe("the Messenger CTA", () => {
  it("links to the messenger.com thread, which opens the chat from Meta's in-app browsers", () => {
    expect(SOCIAL_LINKS.messenger).toMatch(
      /^https:\/\/www\.messenger\.com\/t\/\d+$/
    );
    expect(html).toContain(`href="${SOCIAL_LINKS.messenger}"`);
  });

  it("navigates in the same tab: a new window closes the ad's webview", () => {
    expect(html).not.toContain("target=");
  });
});
