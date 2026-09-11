import dynamic from "next/dynamic";
import { Hero } from "@/components/blocks/Hero";

// Lazy load below-the-fold sections to improve initial load performance
const AboutSection = dynamic(
  () =>
    import("@/components/blocks/AboutSection").then((mod) => ({
      default: mod.AboutSection,
    })),
  {
    loading: () => <div className="min-h-[400px]" />,
  }
);

const ServicesSection = dynamic(
  () =>
    import("@/components/blocks/ServicesSection").then((mod) => ({
      default: mod.ServicesSection,
    })),
  {
    loading: () => <div className="min-h-[400px]" />,
  }
);

const TestimonialsSection = dynamic(
  () =>
    import("@/components/blocks/TestimonialsSection").then((mod) => ({
      default: mod.TestimonialsSection,
    })),
  {
    loading: () => <div className="min-h-[400px]" />,
  }
);

const ContactSection = dynamic(
  () =>
    import("@/components/blocks/ContactSection").then((mod) => ({
      default: mod.ContactSection,
    })),
  {
    loading: () => <div className="min-h-[400px]" />,
  }
);

export default function HomePage() {
  return (
    <>
      <Hero />
      <AboutSection />
      <ServicesSection />
      <TestimonialsSection />
      <ContactSection />
    </>
  );
}
