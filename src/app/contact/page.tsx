import { Metadata } from "next";
import { ContactSection } from "@/components/blocks/ContactSection";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Have questions? Contact COZYFRESH. We're here to help with any questions about our cleaning services.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return <ContactSection />;
}
