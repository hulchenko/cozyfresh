import { Ban } from "lucide-react";
import { removeManualBlockAction } from "@/actions/admin";
import { ActionButton } from "@/components/admin/ActionButton";
import { BusyDayForm } from "@/components/admin/BusyDayForm";
import { formatDate } from "@/lib/business-calendar";
import type { ManualDayBlock } from "@/types/database";

interface BlockedDaysProps {
  /** YYYY-MM-DD dates with an active website booking. */
  bookedDates: string[];
  blocks: ManualDayBlock[];
}

export function BlockedDays({ bookedDates, blocks }: BlockedDaysProps) {
  return (
    <div className="bg-muted border border-border rounded-lg p-4 sm:p-6 space-y-6">
      <div className="flex items-center gap-2 text-foreground">
        <Ban className="w-5 h-5 text-amber-500 flex-shrink-0" />
        <h2 className="text-lg font-semibold">Blocked days</h2>
      </div>

      <BusyDayForm
        bookedDates={bookedDates}
        blockedDates={blocks.map((block) => block.booking_date)}
      />

      {blocks.length === 0 ? (
        <p className="text-sm text-muted-foreground">No days marked busy.</p>
      ) : (
        <ul className="divide-y divide-border border border-border rounded-md overflow-hidden">
          {blocks.map((block) => (
            <li
              key={block.id}
              className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-3 py-3 bg-card/50"
            >
              <div className="min-w-0">
                <p className="font-medium text-foreground">
                  {formatDate(block.booking_date, "withYear")}
                </p>
                {block.note && (
                  <p className="text-sm text-muted-foreground truncate">
                    {block.note}
                  </p>
                )}
              </div>
              <ActionButton
                action={removeManualBlockAction.bind(null, block.id)}
                confirmMessage="Customers will be able to book this day again. Remove?"
                variant="outline"
                size="sm"
                className="shrink-0 self-start sm:self-center"
              >
                Remove
              </ActionButton>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
