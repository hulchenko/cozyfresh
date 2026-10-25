import type { Metadata } from "next";
import { MessengerVariants } from "./MessengerVariants";

export const metadata: Metadata = {
  title: "Messenger link test",
  robots: { index: false, follow: false },
};

export default function MessengerTestPage() {
  return <MessengerVariants />;
}
