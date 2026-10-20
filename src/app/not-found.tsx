import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { HIGHLIGHT, TYPOGRAPHY } from "@/lib/styles";
import { UnderlineDecoration } from "@/components/icons";

export const metadata: Metadata = {
  title: "Page not found",
  robots: "noindex",
};

export default function NotFound() {
  return (
    <section className="flex min-h-screen items-center justify-center bg-background px-4 pt-20 pb-16">
      <div className="max-w-md text-center">
        <h1 className={TYPOGRAPHY.h2}>
          Page{" "}
          <span className={HIGHLIGHT.wrapper}>
            not found
            <UnderlineDecoration className={HIGHLIGHT.underline} />
          </span>
        </h1>
        <p className="mb-6 text-muted-foreground">
          The page you&apos;re looking for doesn&apos;t exist or has moved.
        </p>
        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <Button size="lg" asChild>
            <Link href="/">Back to Home</Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="/book-service">Book a cleaning</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
