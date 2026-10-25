"use client";

import { useState, useSyncExternalStore } from "react";
import { SOCIAL_LINKS } from "@/lib/constants";

const PAGE_ID = SOCIAL_LINKS.messenger.split("/").pop();
const MME = SOCIAL_LINKS.messenger;
const ANDROID_INTENT = `intent://user-thread/${PAGE_ID}#Intent;scheme=fb-messenger;package=com.facebook.orca;S.browser_fallback_url=${encodeURIComponent(MME)};end`;

type Variant = {
  id: string;
  title: string;
  fix: string;
  platform: "iOS + Android" | "iOS" | "Android";
} & (
  | { kind: "link"; href: string; target?: "_blank"; rel?: string }
  | { kind: "script"; run: () => void }
);

const VARIANTS: Variant[] = [
  {
    id: "A",
    title: "Current (baseline)",
    fix: "None. <a href=m.me target=_blank rel=noopener noreferrer>. Expected: webview closes, back on feed.",
    platform: "iOS + Android",
    kind: "link",
    href: MME,
    target: "_blank",
    rel: "noopener noreferrer",
  },
  {
    id: "B",
    title: "Keep _blank, drop rel",
    fix: "Same as A without rel=noopener noreferrer. Tests whether rel changes the window handling.",
    platform: "iOS + Android",
    kind: "link",
    href: MME,
    target: "_blank",
  },
  {
    id: "C",
    title: "Same tab",
    fix: "Drop target=_blank. Plain <a href=m.me>. Webview navigates itself instead of opening a new window.",
    platform: "iOS + Android",
    kind: "link",
    href: MME,
  },
  {
    id: "D",
    title: "Same tab + ref param",
    fix: "C plus ?ref=messenger_test. The ref would also let us attribute Messenger leads to this page.",
    platform: "iOS + Android",
    kind: "link",
    href: `${MME}?ref=messenger_test`,
  },
  {
    id: "E",
    title: "Script navigation",
    fix: "onClick sets window.location.href = m.me. Script-driven navigation instead of a link click.",
    platform: "iOS + Android",
    kind: "script",
    run: () => {
      window.location.href = MME;
    },
  },
  {
    id: "F",
    title: "window.open(_self)",
    fix: 'onClick calls window.open(m.me, "_self"). Same-window open via script.',
    platform: "iOS + Android",
    kind: "script",
    run: () => {
      window.open(MME, "_self");
    },
  },
  {
    id: "G",
    title: "messenger.com/t/<id>",
    fix: "Same tab link to messenger.com instead of m.me. Different redirect path; may skip the m.facebook.com interstitial.",
    platform: "iOS + Android",
    kind: "link",
    href: `https://www.messenger.com/t/${PAGE_ID}`,
  },
  {
    id: "H",
    title: "facebook.com/messages/t/<id>",
    fix: "Same tab link to the facebook.com thread URL. Another web entry point to the same chat.",
    platform: "iOS + Android",
    kind: "link",
    href: `https://www.facebook.com/messages/t/${PAGE_ID}`,
  },
  {
    id: "I",
    title: "Messenger app scheme",
    fix: "fb-messenger://user-thread/<id>. Opens the app directly, no web redirect. Fails if Messenger is not installed, and the webview may block custom schemes.",
    platform: "iOS",
    kind: "link",
    href: `fb-messenger://user-thread/${PAGE_ID}`,
  },
  {
    id: "J",
    title: "Open in Safari (experimental)",
    fix: "x-safari-https://m.me/<id>. Tries to leave the webview for Safari, where the m.me universal link should open Messenger. May be ignored by the webview.",
    platform: "iOS",
    kind: "link",
    href: `x-safari-https://m.me/${PAGE_ID}`,
  },
  {
    id: "K",
    title: "Android intent",
    fix: "intent:// URL for the Messenger package, with m.me as browser fallback. Opens the app directly on Android.",
    platform: "Android",
    kind: "link",
    href: ANDROID_INTENT,
  },
];

export function MessengerVariants() {
  const ua = useSyncExternalStore(
    () => () => {},
    () => navigator.userAgent,
    () => ""
  );
  const [log, setLog] = useState<string[]>([]);

  const record = (id: string) =>
    setLog((prev) =>
      [`${new Date().toLocaleTimeString()} tapped ${id}`, ...prev].slice(0, 10)
    );

  return (
    <main className="mx-auto max-w-md space-y-4 p-4 pt-24">
      <h1 className="text-xl font-bold">Messenger link test</h1>
      <p className="text-sm text-muted-foreground">
        Each button is one candidate fix. Pass = Messenger app opens the
        cozyfresh chat.
      </p>
      <ul className="space-y-4">
        {VARIANTS.map((v) => {
          const buttonClass =
            "block w-full rounded-lg bg-[#0078FF] px-4 py-3 text-left font-semibold text-white";
          const label = `${v.id}. ${v.title}`;
          return (
            <li key={v.id} className="space-y-1">
              {v.kind === "link" ? (
                <a
                  href={v.href}
                  target={v.target}
                  rel={v.rel}
                  className={buttonClass}
                  onClick={() => record(v.id)}
                >
                  {label}
                </a>
              ) : (
                <button
                  type="button"
                  className={buttonClass}
                  onClick={() => {
                    record(v.id);
                    v.run();
                  }}
                >
                  {label}
                </button>
              )}
              <p className="text-xs">
                <span className="font-semibold">[{v.platform}]</span> {v.fix}
              </p>
            </li>
          );
        })}
      </ul>
      <section className="space-y-1 text-xs">
        <h2 className="font-semibold">Last taps</h2>
        {log.length ? log.map((l) => <p key={l}>{l}</p>) : <p>none yet</p>}
      </section>
      <section className="space-y-1 break-all text-xs">
        <h2 className="font-semibold">User agent</h2>
        <p>{ua || "…"}</p>
      </section>
    </main>
  );
}
