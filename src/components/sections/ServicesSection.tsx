import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ServiceCard } from "./ServiceCard";
import { services } from "@/lib/constants";

interface ServicesSectionProps {
  showHeader?: boolean;
}

export function ServicesSection({ showHeader = true }: ServicesSectionProps) {
  return (
    <section
      className={`${showHeader ? "py-12" : "pt-24 pb-12"} bg-gradient-to-br from-gray-50 to-white`}
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        {showHeader && (
          <div className="text-center mb-10">
            <h2 className="font-heading text-4xl sm:text-5xl font-light leading-tight tracking-tight mb-4">
              Our <span className="text-brand-pink">Services</span>
            </h2>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">
              Professional cleaning services tailored to your needs. From deep
              cleans to regular maintenance, we&apos;ve got you covered.
            </p>
          </div>
        )}

        {/* Services Grid - Optimized for 4 services */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-6xl mx-auto">
          {services.map((service, idx) => (
            <ServiceCard
              key={service.title || idx}
              icon={service.icon}
              title={service.title || ""}
              description={service.description || ""}
              index={idx}
            />
          ))}
        </div>

        {/* CTA Section */}
        <div className="text-center mt-16">
          <p className="text-gray-600 mb-6">
            Ready to experience the Crystal Clean difference?
          </p>
          <Button size="lg" className="text-lg px-8 shadow-md" asChild>
            <Link href="/contact">
              Get Your Free Quote
              <svg
                className="ml-2 w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 8l4 4m0 0l-4 4m4-4H3"
                />
              </svg>
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
