import type { Service, Testimonial } from "@/types";

// Services offered by Crystal Clean Calgary
export const services: Service[] = [
  {
    icon: "/icons/icon-1.svg",
    title: "Move-in/out cleaning",
    description:
      "Complete top-to-bottom cleaning for seamless transitions. Perfect for new homes or preparing for the next tenant.",
  },
  {
    icon: "/icons/icon-2.svg",
    title: "Deep cleaning",
    description:
      "Intensive cleaning that reaches every corner. Ideal for seasonal refreshes or when you need that extra sparkle.",
  },
  {
    icon: "/icons/icon-3.svg",
    title: "Commercial cleaning",
    description:
      "Professional office and business cleaning services. Keep your workspace pristine and welcoming for clients and employees.",
  },
  {
    icon: "/icons/icon-4.svg",
    title: "Airbnb/short-term rental cleaning",
    description:
      "Fast, thorough turnovers between guests. Ensure 5-star reviews with our reliable short-term rental cleaning service.",
  },
  {
    icon: "/icons/icon-5.svg",
    title: "Post-construction cleanup",
    description:
      "Thorough cleanup after renovations or construction projects. We remove dust, debris, and construction residue to make your newly renovated space move-in ready.",
  },
];

// Customer testimonials
export const TESTIMONIALS: Testimonial[] = [
  {
    name: "Sarah Johnson",
    role: "Homeowner",
    text: "Crystal Clean transformed my home! Their attention to detail is incredible and the team is so professional. I couldn't be happier!",
    rating: 5,
    avatar: "SJ",
  },
  {
    name: "Michael Chen",
    role: "Business Owner",
    text: "Outstanding service for our office space. They're reliable, thorough, and always go above and beyond. Highly recommend!",
    rating: 5,
    avatar: "MC",
  },
  {
    name: "Emily Rodriguez",
    role: "Busy Parent",
    text: "As a working mom, Crystal Clean is a lifesaver! They're flexible with scheduling and my house always sparkles afterwards.",
    rating: 5,
    avatar: "ER",
  },
  {
    name: "David Thompson",
    role: "Retiree",
    text: "Exceptional quality and friendly service. They treat my home with such care and respect. Worth every penny!",
    rating: 5,
    avatar: "DT",
  },
  {
    name: "Lisa Park",
    role: "Property Manager",
    text: "We use Crystal Clean for multiple properties. Consistent, reliable, and professional every single time. Amazing team!",
    rating: 5,
    avatar: "LP",
  },
];
