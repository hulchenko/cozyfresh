import { Hero } from "@/components/Hero";
import { AboutSection } from "@/components/AboutSection";
import { ServicesSection } from "@/components/ServicesSection";
import { TestimonialsSection } from "@/components/TestimonialsSection";
import { ContactSection } from "@/components/ContactSection";

export default function HomePage() {
  return (
    <>
      <Hero />
      <section className="bg-brand-pinkLighter">
        <AboutSection />
      </section>
      <ServicesSection />
      <section className="bg-brand-pinkLighter">
        <TestimonialsSection />
      </section>
      <ContactSection />
    </>
  );
}
