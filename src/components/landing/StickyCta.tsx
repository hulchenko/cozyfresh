import Link from "next/link";
import { ArrowRightIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { LANDING } from "@/lib/styles";

export function StickyCta() {
  return (
    <div className="sticky bottom-0 z-40 border-t border-border bg-background/95 py-3 backdrop-blur-sm">
      <div className={LANDING.column}>
        <Button
          size="lg"
          className="w-full shadow-lift"
          render={<Link href="/book-service" />}
        >
          Get my price
          <ArrowRightIcon className="ml-2" />
        </Button>
      </div>
    </div>
  );
}
