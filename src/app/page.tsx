import { Hero } from "@/components/hero";
import { AboutSection } from "@/components/AboutSection";
import { ServicesSection } from "@/components/ServicesSection";
import { Testimonials } from "@/components/testimonials";
import { ContactSection } from "@/components/ContactSection";

export default function HomePage() {
  return (
    <>
      <Hero />
      <AboutSection />
      <ServicesSection />
      <Testimonials />
      <ContactSection />
    </>
  );
}
