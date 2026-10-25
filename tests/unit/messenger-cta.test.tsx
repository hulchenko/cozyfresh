import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MessengerCta } from "@/components/MessengerCta";
import { SOCIAL_LINKS } from "@/lib/constants";
import { messengerHref } from "@/lib/messenger";

const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)";
const FACEBOOK_IOS = `${IPHONE} [FBAN/FBIOS;FBAV/500.0.0.0.0;]`;
const MESSENGER_IOS = `${IPHONE} [FBAN/MessengerForiOS;FBAV/500.0.0.0.0;]`;
const MESSENGER_ANDROID =
  "Mozilla/5.0 (Linux; Android 14; Pixel 8 Build/AP1A; wv) [FB_IAB/MESSENGER;FBAV/500.0.0.0.0;]";

describe("the Messenger CTA", () => {
  it("renders the messenger.com thread, which opens the chat from the Facebook app's webview", () => {
    expect(SOCIAL_LINKS.messenger).toMatch(
      /^https:\/\/www\.messenger\.com\/t\/\d+$/
    );
    const html = renderToStaticMarkup(<MessengerCta />);
    expect(html).toContain(`href="${SOCIAL_LINKS.messenger}"`);
  });

  it("navigates in the same tab: a new window closes the ad's webview", () => {
    expect(renderToStaticMarkup(<MessengerCta />)).not.toContain("target=");
  });
});

describe("messengerHref", () => {
  it("uses m.me only inside the iOS Messenger webview", () => {
    expect(messengerHref(MESSENGER_IOS)).toBe(SOCIAL_LINKS.messengerIosWebview);
  });

  it.each([
    ["the Facebook app on iOS", FACEBOOK_IOS],
    ["the Messenger app on Android", MESSENGER_ANDROID],
    ["a regular browser", IPHONE],
    ["no user agent", ""],
  ])("keeps the default link in %s", (_name, userAgent) => {
    expect(messengerHref(userAgent)).toBe(SOCIAL_LINKS.messenger);
  });
});
