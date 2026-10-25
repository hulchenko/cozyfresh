import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MessengerCta } from "@/components/MessengerCta";
import { SOCIAL_LINKS } from "@/lib/constants";
import { messengerHref } from "@/lib/messenger";

const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 27_0_1 like Mac OS X)";
// Captured from an iPhone 13 Pro on iOS 27.0.1.
const MESSENGER_IOS =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 27_0_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/24A446 [FBAN/FBIOS;FBAV/584.0.0.33.109;FBBV/1093507478;FBDV/iPhone14,2;FBMD/iPhone;FBSN/iOS;FBSV/27.0.1;FBSS/3;FBCR/;FBID/phone;FBLC/en_CA;FBOP/80]";
const FACEBOOK_IOS =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 27_0_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/24A446 Safari/604.1 [FBAN/FBIOS;FBAV/584.1.0.65.70;FBBV/1097955119;FBDV/iPhone14,2;FBMD/iPhone;FBSN/iOS;FBSV/27.0.1;FBSS/3;FBID/phone;FBLC/en_US;FBOP/5;FBRV/0;IABMV/1]";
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
