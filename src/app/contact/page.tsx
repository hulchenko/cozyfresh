import { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";

export const metadata: Metadata = {
  title: "Contact",
  description: "Call, email, or send a quick message to Crystal Clean Calgary.",
};

export default function ContactPage() {
  return <ContactSection />;
}
import { ContactSection } from "@/components/ContactSection";
