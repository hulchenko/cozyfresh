import { ServiceCard } from "./ServiceCard";
import { services } from "@/constants/services";

export function ServicesSection() {
  return (
    <div className="container mx-auto py-16">
      <h1 className="font-heading text-3xl sm:text-4xl font-thin leading-tight tracking-tight mb-6">
        Our <span className="text-brand-pink">Services</span>
      </h1>
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((service, idx) => (
          <ServiceCard
            key={service.title || idx}
            icon={service.icon}
            image={service.image}
            title={service.title || ""}
            description={service.description || ""}
          />
        ))}
      </div>
    </div>
  );
}
