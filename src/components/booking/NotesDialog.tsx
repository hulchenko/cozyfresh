"use client";

import { BookingFormData } from "@/types/booking";
import { ModalDialog } from "@/components/booking/ModalDialog";
import {
  FloatingField,
  FLOATING_INPUT_CLASS,
} from "@/components/FloatingField";
import { Textarea } from "@/components/ui/textarea";
import { LIMITS } from "@/lib/validation";
import { cn } from "@/lib/utils";

const NOTES = [
  { field: "parking", label: "Parking, e.g. visitor P1 or street (optional)" },
  {
    field: "accessDetails",
    label: "Access, e.g. buzzer, fob or door code (optional)",
  },
  {
    field: "additionalNotes",
    label: "Allergies, preferences, anything else? (optional)",
  },
] as const;

interface NotesDialogProps {
  open: boolean;
  onClose: () => void;
  formData: BookingFormData;
  updateField: <K extends keyof BookingFormData>(
    field: K,
    value: BookingFormData[K]
  ) => void;
}

export function NotesDialog({
  open,
  onClose,
  formData,
  updateField,
}: NotesDialogProps) {
  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Anything we should know?"
      description="All optional. Skip it if there's nothing to add."
    >
      {NOTES.map(({ field, label }) => (
        <FloatingField key={field} id={field} label={label}>
          <Textarea
            className={cn(FLOATING_INPUT_CLASS, "h-auto pt-6")}
            id={field}
            maxLength={LIMITS.note}
            rows={2}
            placeholder=" "
            value={formData[field]}
            onChange={(e) => updateField(field, e.target.value)}
          />
        </FloatingField>
      ))}
    </ModalDialog>
  );
}
