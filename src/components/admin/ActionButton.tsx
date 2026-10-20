"use client";

import { useState, useTransition, type ComponentProps } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ActionButtonProps
  extends Pick<
    ComponentProps<typeof Button>,
    "variant" | "size" | "className"
  > {
  /** A Server Action, usually bound to an id. */
  action: () => Promise<{ error?: string }>;
  /** When set, the first click asks this question and needs a second click. */
  confirmMessage?: string;
  children: React.ReactNode;
}

export function ActionButton({
  action,
  confirmMessage,
  children,
  variant,
  size = "lg",
  className,
}: ActionButtonProps) {
  const [pending, startTransition] = useTransition();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string>();

  const run = () => {
    setConfirming(false);
    setError(undefined);
    startTransition(async () => {
      try {
        const result = await action();
        if (result.error) setError(result.error);
      } catch (e) {
        console.error("[Admin] Action failed:", e);
        setError("Something went wrong. Please try again.");
      }
    });
  };

  return (
    <div className={className}>
      {confirming ? (
        <div className="flex items-center gap-2" role="alert">
          <span className="text-sm text-foreground">{confirmMessage}</span>
          <Button size="sm" variant={variant} onClick={run}>
            Yes
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setConfirming(false)}
          >
            No
          </Button>
        </div>
      ) : (
        <Button
          type="button"
          size={size}
          variant={variant}
          disabled={pending}
          onClick={confirmMessage ? () => setConfirming(true) : run}
          className="w-full"
        >
          {pending ? <Loader2 className="w-4 h-4 animate-spin" /> : children}
        </Button>
      )}
      {error && (
        <p className="mt-1 text-sm text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
