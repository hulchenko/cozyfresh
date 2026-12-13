"use client";

import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  useEffect,
  useId,
  useRef,
  type MouseEvent,
  type ReactNode,
} from "react";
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

/** Clicks on a native dialog's backdrop land on the <dialog> itself. */
export function closeOnBackdropClick(e: MouseEvent<HTMLDialogElement>) {
  if (e.target === e.currentTarget) e.currentTarget.close();
}

/** A native modal: centred, dimmed backdrop, closes on Escape or a backdrop click. */
export function ModalDialog({
  open,
  onClose,
  onDone = onClose,
  title,
  description,
  footer,
  children,
}: ModalDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // The page behind the dialog must not scroll when a touch lands on the backdrop.
  // The html scrollbar gutter is stable, so the layout does not shift.
  useEffect(() => {
    if (!open) return;
    const { documentElement: html, body } = document;
    const previous = [html.style.overflow, body.style.overflow];
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    return () => {
      [html.style.overflow, body.style.overflow] = previous;
    };
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={closeOnBackdropClick}
      className="m-auto max-h-[95dvh] w-[calc(100%-1rem)] max-w-md flex-col overflow-hidden overscroll-contain rounded-2xl border border-border bg-background p-0 text-foreground backdrop:bg-foreground/50 open:flex"
    >
      <div className="flex items-start justify-between gap-3 border-b border-border px-5 py-4">
        <div>
          <Text
            role="subheading"
            as="h2"
            id={titleId}
            className="font-bold text-inherit"
          >
            {title}
          </Text>
          {description && (
            <Text role="small" className="mt-0.5">
              {description}
            </Text>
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

      {/* Only an open dialog renders its fields; the form keeps their values. */}
      {open && (
        <>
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
        </>
      )}
    </dialog>
  );
}
