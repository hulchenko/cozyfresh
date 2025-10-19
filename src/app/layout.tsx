import "./globals.css";
import type { Metadata } from "next";
import { Playfair_Display, Inter } from "next/font/google";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

// Optimized font loading with next/font
const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.cozyfresh.ca"),
  title: {
    default: "COZYFRESH — Professional Home & Office Cleaning Calgary",
    template: "%s | COZYFRESH",
  },
  description:
    "Ladies-run cleaning service in Calgary. Sparkling results, friendly care. Before & after gallery, fair pricing, easy booking.",
  alternates: { canonical: "/" },
  icons: {
    icon: "/icons/dandelion-logo.svg",
    apple: "/icons/dandelion-logo.svg",
  },
  openGraph: {
    type: "website",
    title: "COZYFRESH - Professional Cleaning Services",
    siteName: "COZYFRESH",
    description:
      "Ladies-run cleaning service delivering sparkling results across Calgary.",
    url: "https://www.cozyfresh.ca",
    images: [
      {
        url: "/images/og.jpg",
        width: 1200,
        height: 630,
        alt: "COZYFRESH - Professional Cleaning Services",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "COZYFRESH - Professional Cleaning Services",
    description:
      "Ladies-run cleaning service delivering sparkling results across Calgary.",
    images: ["/images/og.jpg"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const localBusinessJsonLd = {
    "@context": "https://schema.org",
    "@type": "CleaningService",
    name: "COZYFRESH CLEANING CORP.",
    areaServed: "Calgary, AB",
    email: "cozyfreshcleaningcorp@gmail.com",
    telephone: "+1-825-561-1781",
    url: "https://www.cozyfresh.ca",
    image: "/images/og.jpg",
    sameAs: [],
  };

  return (
    <html lang="en" className={`${playfair.variable} ${inter.variable}`}>
      <head>
        {/* Preload LCP image for faster page load */}
        <link
          rel="preload"
          as="image"
          href="/images/img-1.webp"
          fetchPriority="high"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(localBusinessJsonLd),
          }}
        />
      </head>
      <body className="text-brand-dark min-h-screen flex flex-col">
        {/* Skip to main content link for screen readers */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-neon-mint-400 focus:text-dark-bg focus:rounded-md focus:font-medium focus:shadow-lg"
        >
          Skip to main content
        </a>
        <Header />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
