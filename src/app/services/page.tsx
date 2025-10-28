'use client';

import { ServicesSection } from "@/components/sections/ServicesSection";
import { useEffect } from "react";
import { trackFacebookEvent } from "@/lib/analytics";

export default function ServicesPage() {
  useEffect(() => {
    // Track ViewContent event for services page
    trackFacebookEvent('ViewContent', {
      content_name: 'Cleaning Services',
      content_category: 'Service',
    });
  }, []);

  return <ServicesSection />;
}
