import type { Service, Testimonial } from "@/types";

export const COMPANY_NAME = "COZYFRESH";
export const COMPANY_LEGAL_NAME = "COZYFRESH CLEANING CORP.";
export const COMPANY_EMAIL = "madebycozyfresh@gmail.com";
export const COMPANY_PHONE = "+1-825-561-1781";
export const COMPANY_PHONE_DISPLAY = "825-561-1781";
export const COMPANY_URL = "https://www.cozyfresh.ca";
export const COMPANY_NOREPLY_EMAIL = "noreply@cozyfresh.ca";

export const GOOGLE_BUSINESS_URL =
  "https://www.google.com/maps/place/COZYFRESH+CLEANING+CORP/@51.0706133,-114.3930302,9z/data=!4m15!1m8!3m7!1s0xa880a449bd503003:0xcfceb0b4fedd2cc3!2sCOZYFRESH+CLEANING+CORP!8m2!3d51.0706133!4d-114.3930302!10e1!16s%2Fg%2F11mkg2h6gn!3m5!1s0xa880a449bd503003:0xcfceb0b4fedd2cc3!8m2!3d51.0706133!4d-114.3930302!16s%2Fg%2F11mkg2h6gn";

export const SOCIAL_LINKS = {
  facebook: "https://www.facebook.com/profile.php?id=61582799495733",
  instagram: "https://www.instagram.com/cozyfresh.cleaning",
  google: GOOGLE_BUSINESS_URL,
} as const;

export const REVIEWS_DEFAULT_RATING = 5.0;
export const REVIEWS_DEFAULT_COUNT = 11;
export const REVIEW_TEXT_MAX_LENGTH = 250;

export const navItems = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/about", label: "About" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
  { href: "/book-service", label: "Book" },
] as const;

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
    text: "They transformed my home! Their attention to detail is incredible and the team is so professional. I couldn't be happier!",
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
    text: "As a working mom, this service is a lifesaver! They're flexible with scheduling and my house always sparkles afterwards.",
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
    text: "We use them for multiple properties. Consistent, reliable, and professional every single time. Amazing team!",
    rating: 5,
    avatar: "LP",
  },
];
