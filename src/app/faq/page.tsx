import { Metadata } from "next";
import Script from "next/script";
import {
  FAQSection,
  generateFAQSchema,
} from "@/components/sections/FAQSection";

export const metadata: Metadata = {
  title: "FAQ - Frequently Asked Questions",
  description:
    "Get answers to common questions about COZYFRESH cleaning services in Calgary. Learn about pricing, scheduling, services, and policies.",
  alternates: { canonical: "/faq" },
};

export default function FAQPage() {
  return (
    <>
      {/* 
        FAQ Schema (JSON-LD structured data):
        This helps Google display our FAQs as rich snippets in search results.
        When someone searches for questions about cleaning services, Google can show
        our Q&A directly in the search results as expandable boxes, which:
        - Increases visibility and click-through rates
        - Improves SEO ranking for question-based searches
        - Follows Google's official guidelines for FAQ pages
      */}
      <Script
        id="faq-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(generateFAQSchema()),
        }}
      />
      <FAQSection />
    </>
  );
}
