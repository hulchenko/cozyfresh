"use client";

import { X } from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  type MouseEvent,
  type ReactNode,
} from "react";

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
      className="m-auto max-h-[95dvh] w-[calc(100%-1rem)] max-w-md flex-col overflow-hidden overscroll-contain rounded-2xl border border-border bg-background p-0 text-foreground backdrop:bg-black/50 open:flex"
    >
      <div className="flex items-start justify-between gap-3 border-b border-border px-5 py-4">
        <div>
          <h2 id={titleId} className="text-lg font-bold">
            {title}
          </h2>
          {description && (
            <p className="mt-0.5 text-sm text-muted-foreground">
              {description}
            </p>
          )}
        </div>
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-foreground hover:bg-border"
        >
          <X className="size-4" aria-hidden />
        </button>
      </div>

      {/* Only an open dialog renders its fields; the form keeps their values. */}
      {open && (
        <>
          <div className="space-y-4 overflow-y-auto overscroll-contain px-5 py-4">
            {children}
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-border bg-card px-5 py-3">
            <div className="text-sm text-muted-foreground">{footer}</div>
            <button
              type="button"
              onClick={onDone}
              className="rounded-lg bg-primary px-6 py-2.5 font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Done
            </button>
          </div>
        </>
      )}
    </dialog>
  );
}
