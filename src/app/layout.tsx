import "./globals.css";
import type { Metadata } from "next";
import { Suspense } from "react";
import { Manrope } from "next/font/google";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/next";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MetaPixel } from "@/components/MetaPixel";
import { reviews } from "@/lib/reviews";
import {
  COMPANY_NAME,
  COMPANY_LEGAL_NAME,
  COMPANY_EMAIL,
  COMPANY_PHONE,
  COMPANY_URL,
} from "@/lib/constants";

// Manrope - Modern, minimal, exceptional readability
// Used for both headings and body text for a cohesive, clean aesthetic
const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(COMPANY_URL),
  title: {
    default: `${COMPANY_NAME} — Professional Home & Office Cleaning Calgary`,
    template: `%s | ${COMPANY_NAME}`,
  },
  description:
    "Founder-run Calgary cleaning. On time, own supplies, every room checked twice.",
  alternates: { canonical: "/" },
  icons: {
    icon: "/icons/dandelion-logo.svg",
    apple: "/icons/dandelion-logo.svg",
  },
  openGraph: {
    type: "website",
    title: `${COMPANY_NAME} - Professional Cleaning Services`,
    siteName: COMPANY_NAME,
    description:
      "Ladies-run cleaning service delivering sparkling results across Calgary.",
    url: COMPANY_URL,
  },
  twitter: {
    card: "summary_large_image",
    title: `${COMPANY_NAME} - Professional Cleaning Services`,
    description:
      "Ladies-run cleaning service delivering sparkling results across Calgary.",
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
    name: COMPANY_LEGAL_NAME,
    areaServed: "Calgary, AB",
    email: COMPANY_EMAIL,
    telephone: COMPANY_PHONE,
    url: COMPANY_URL,
    image: `${COMPANY_URL}/opengraph-image.jpg`,
    sameAs: [],
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: reviews.averageRating.toString(),
      reviewCount: reviews.totalReviews.toString(),
      bestRating: "5",
      worstRating: "1",
    },
  };

  return (
    <html lang="en" className={manrope.variable} data-scroll-behavior="smooth">
      <head>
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
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-primary focus:text-primary-foreground focus:rounded-md focus:font-medium focus:shadow-lg"
        >
          Skip to main content
        </a>
        <Suspense
          fallback={
            <header className="fixed left-0 right-0 z-50 h-[72px] border-b border-border bg-card/95 lg:h-20" />
          }
        >
          <Header />
        </Suspense>
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Footer />
        <SpeedInsights />
        <Analytics />
        <Suspense fallback={null}>
          <MetaPixel />
        </Suspense>
      </body>
    </html>
  );
}
