import { SOCIAL_LINKS } from "@/lib/constants";

const IOS = /iPhone|iPad|iPod/;
// Messenger's iOS webview reports FBAN/FBIOS like the Facebook app does. FBOP/80
// and the absence of IABMV (which the Facebook app's webview sends) tell them apart.
const FACEBOOK_IOS_APP = /FBAN\/FBIOS/;
const MESSENGER_ENTRY = /FBOP\/80\b/;
const FACEBOOK_WEBVIEW = /IABMV/;

export function messengerHref(userAgent: string) {
  const inMessengerWebview =
    IOS.test(userAgent) &&
    FACEBOOK_IOS_APP.test(userAgent) &&
    MESSENGER_ENTRY.test(userAgent) &&
    !FACEBOOK_WEBVIEW.test(userAgent);
  return inMessengerWebview
    ? SOCIAL_LINKS.messengerIosWebview
    : SOCIAL_LINKS.messenger;
}
