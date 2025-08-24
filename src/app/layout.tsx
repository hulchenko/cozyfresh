import "./globals.css";
import type { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { ActiveSectionProvider } from "@/context/useActiveSection";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.crystalcleancalgary.example"),
  title: {
    default: "Crystal Clean Calgary — Professional Home & Office Cleaning",
    template: "%s | Crystal Clean Calgary",
  },
  description: "Ladies-run cleaning service in Calgary. Sparkling results, friendly care. Before & after gallery, fair pricing, easy booking.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    title: "Crystal Clean Calgary",
    siteName: "Crystal Clean Calgary",
    description: "Ladies-run cleaning service delivering sparkling results across Calgary.",
    url: "https://www.crystalcleancalgary.example",
    images: [
      {
        url: "/images/og.jpg",
        width: 1200,
        height: 630,
        alt: "Crystal Clean Calgary",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Crystal Clean Calgary",
    description: "Ladies-run cleaning service delivering sparkling results across Calgary.",
    images: ["/images/og.jpg"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const localBusinessJsonLd = {
    "@context": "https://schema.org",
    "@type": "CleaningService",
    name: "Crystal Clean Calgary",
    areaServed: "Calgary, AB",
    email: "madebycrystalclean@gmail.com",
    telephone: "+1-825-561-1781",
    url: "https://www.crystalcleancalgary.example",
    image: "/images/og.jpg",
    sameAs: [],
  };

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Playfair+Display:wght@600;700&display=swap" rel="stylesheet" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd) }} />
      </head>
      <body className="text-brand-dark min-h-screen flex flex-col">
        <ActiveSectionProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </ActiveSectionProvider>
      </body>
    </html>
  );
}
