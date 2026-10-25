import { SOCIAL_LINKS } from "@/lib/constants";

const IOS = /iPhone|iPad|iPod/;
const MESSENGER_APP = /FBAN\/Messenger/;

export function messengerHref(userAgent: string) {
  return IOS.test(userAgent) && MESSENGER_APP.test(userAgent)
    ? SOCIAL_LINKS.messengerIosWebview
    : SOCIAL_LINKS.messenger;
}
