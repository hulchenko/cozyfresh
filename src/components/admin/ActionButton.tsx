"use client";

import { useState, useTransition, type ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";

interface ActionButtonProps extends Pick<
  ComponentProps<typeof Button>,
  "variant"
> {
  className?: string;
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
          <Text role="small" as="span" className="text-foreground">
            {confirmMessage}
          </Text>
          <Button variant={variant} onClick={run}>
            Yes
          </Button>
          <Button variant="secondary" onClick={() => setConfirming(false)}>
            No
          </Button>
        </div>
      ) : (
        <Button
          variant={variant}
          loading={pending}
          onClick={confirmMessage ? () => setConfirming(true) : run}
          className="w-full"
        >
          {children}
        </Button>
      )}
      {error && (
        <Text role="small" className="mt-1 text-destructive" ariaRole="alert">
          {error}
        </Text>
      )}
    </div>
  );
}
