import "./globals.css";
import type { Metadata } from "next";
import { Playfair_Display, Inter } from "next/font/google";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { COMPANY_NAME, COMPANY_LEGAL_NAME, COMPANY_EMAIL, COMPANY_PHONE, COMPANY_URL } from "@/lib/constants";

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
  };

  return (
    <html lang="en" className={`${playfair.variable} ${inter.variable}`}>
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
      </body>
    </html>
  );
}
