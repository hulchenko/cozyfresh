import { Metadata } from "next";
import { FAQSection } from "@/components/sections/FAQSection";

export const metadata: Metadata = {
  title: "FAQ - Frequently Asked Questions",
  description: "Get answers to common questions about COZYFRESH cleaning services in Calgary. Learn about pricing, scheduling, services, and policies.",
  alternates: { canonical: "/faq" },
};

export default function FAQPage() {
  return <FAQSection />;
}

