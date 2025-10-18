import { Metadata } from "next";
import { ContactSection } from "@/components/sections/ContactSection";

export const metadata: Metadata = {
  title: "Contact",
  description: "Call, email, or send a quick message to Crystal Clean Calgary.",
};

export default function ContactPage() {
  return <ContactSection />;
}
