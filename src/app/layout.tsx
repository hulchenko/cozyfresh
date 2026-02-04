import "./globals.css";
import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/next";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { TrackingScripts } from "@/components/analytics/TrackingScripts";
import {
  COMPANY_NAME,
  COMPANY_LEGAL_NAME,
  COMPANY_EMAIL,
  COMPANY_PHONE,
  COMPANY_URL,
  REVIEWS_DEFAULT_RATING,
  REVIEWS_DEFAULT_COUNT,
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
    "Ladies-run cleaning service in Calgary. Sparkling results, friendly care. Before & after gallery, fair pricing, easy booking.",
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
    images: [
      {
        url: "/images/og.jpg",
        width: 1200,
        height: 630,
        alt: `${COMPANY_NAME} - Professional Cleaning Services`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${COMPANY_NAME} - Professional Cleaning Services`,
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
    name: COMPANY_LEGAL_NAME,
    areaServed: "Calgary, AB",
    email: COMPANY_EMAIL,
    telephone: COMPANY_PHONE,
    url: COMPANY_URL,
    image: "/images/og.jpg",
    sameAs: [],
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: REVIEWS_DEFAULT_RATING.toString(),
      reviewCount: REVIEWS_DEFAULT_COUNT.toString(),
      bestRating: "5",
      worstRating: "1",
    },
  };

  // TODO: Once Google Business Profile API is approved and working,
  // fetch reviews dynamically and update aggregateRating with live data
  // from the reviews API endpoint

  return (
    <html lang="en" className={manrope.variable}>
      <head>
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
        <SpeedInsights />
        <Analytics />
        <TrackingScripts />
      </body>
    </html>
  );
}
