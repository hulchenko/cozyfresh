"use client";

import { X } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Text } from "@/components/ui/text";

interface ModalDialogProps {
  open: boolean;
  onClose: () => void;
  /** What the Done button does; closing the dialog when left out. */
  onDone?: () => void;
  title: string;
  description?: string;
  footer?: ReactNode;
  children: ReactNode;
}

export function ModalDialog({
  open,
  onClose,
  onDone = onClose,
  title,
  description,
  footer,
  children,
}: ModalDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent
        showCloseButton={false}
        // eslint-disable-next-line no-restricted-syntax -- keeps the dialog inside the screen
        className="flex max-h-[95dvh] max-w-md flex-col gap-0 overflow-hidden rounded-2xl border border-border bg-background p-0 sm:max-w-md"
      >
        <div className="flex items-start justify-between gap-3 border-b border-border px-5 py-4">
          <div>
            <DialogTitle render={<Text role="subheading" as="h2" />}>
              {title}
            </DialogTitle>
            {description && (
              <DialogDescription render={<Text role="small" as="p" />}>
                {description}
              </DialogDescription>
            )}
          </div>
          <Button
            variant="quiet"
            aria-label="Close"
            onClick={onClose}
            className="w-11 shrink-0 rounded-full bg-muted px-0"
          >
            <X aria-hidden />
          </Button>
        </div>
        <div className="space-y-4 overflow-y-auto overscroll-contain px-5 py-4">
          {children}
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-border bg-card px-5 py-3">
          <Text role="small" as="div">
            {footer}
          </Text>
          <Button onClick={onDone} className="px-6">
            Done
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
