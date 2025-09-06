export interface Testimonial {
  name: string;
  role: string;
  text: string;
  rating: number;
  avatar: string;
}

export interface Service {
  title: string;
  description: string;
  icon: string;
  image?: string;
}

export interface ContactFormData {
  name: string;
  email: string;
  phone?: string;
  message: string;
}

export interface NavItem {
  href: string;
  label: string;
}
