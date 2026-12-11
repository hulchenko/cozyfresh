import {
  Calendar,
  CheckCircle,
  ChevronDown,
  DollarSign,
  Mail,
  MapPin,
  Phone,
  Repeat,
  User,
  XCircle,
} from "lucide-react";
import { cancelBookingAction, completeBookingAction } from "@/actions/admin";
import { ActionButton } from "@/components/admin/ActionButton";
import { BookingSummaryView } from "@/components/admin/BookingSummaryView";
import { businessDate, formatDate } from "@/lib/business-calendar";
import { regularVisitValue } from "@/lib/booking-wording";
import { summarizeBooking } from "@/lib/booking-summary";
import { formatCents, storedEstimate } from "@/lib/pricing-calculator";
import { CITY_LABELS } from "@/lib/pricing-config";
import type { Booking } from "@/types/database";

export function BookingCard({ booking }: { booking: Booking }) {
  const estimate = storedEstimate(booking);
  const summary = summarizeBooking(booking);
  const repeat = regularVisitValue(booking.frequency);
  const warnings = [
    booking.status === "cancelled" &&
      booking.late_cancellation &&
      "Late cancellation: under 24 hours' notice",
    !booking.confirmation_sent_at && "Customer email not sent",
    !booking.admin_notified_at && "Admin email not sent",
  ].filter(Boolean);

  return (
    <div className="bg-muted border border-border rounded-lg p-4 sm:p-6 space-y-4 h-fit">
      {/* Date */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-primary mb-1">
            <Calendar className="w-4 h-4 flex-shrink-0" />
            <span className="font-semibold truncate">
              {formatDate(booking.booking_date, "withYear")}
            </span>
          </div>
          <div className="space-y-0.5 text-[13px] text-muted-foreground">
            <p>
              Booked on{" "}
              {formatDate(
                businessDate(new Date(booking.created_at)),
                "withYear"
              )}
            </p>
          </div>
        </div>
      </div>

      {warnings.length > 0 && (
        <ul
          className="space-y-1 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-[13px] text-destructive"
          role="status"
        >
          {warnings.map((warning) => (
            <li key={String(warning)}>{warning}</li>
          ))}
        </ul>
      )}

      {/* Customer Info */}
      <div className="space-y-2 text-sm">
        <div className="flex items-start gap-2">
          <User className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
          <span className="text-foreground truncate">
            {booking.customer_name}
          </span>
        </div>

        <div className="flex items-start gap-2 min-w-0">
          <Mail className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
          <a
            href={`mailto:${booking.customer_email}`}
            className="text-primary hover:underline truncate block"
          >
            {booking.customer_email}
          </a>
        </div>

        <div className="flex items-start gap-2">
          <Phone className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
          <a
            href={`tel:${booking.customer_phone}`}
            className="text-primary hover:underline"
          >
            {booking.customer_phone}
          </a>
        </div>

        <div className="flex items-start gap-2">
          <MapPin className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
          <span className="text-foreground break-words">
            {booking.customer_address}
            {booking.city && ` · ${CITY_LABELS[booking.city]}`}
          </span>
        </div>

        {repeat && (
          <div className="flex items-start gap-2">
            <Repeat className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
            <span className="font-bold text-primary-dark">
              Repeats {repeat}
            </span>
          </div>
        )}

        <div className="flex items-start gap-2">
          <DollarSign className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
          <span className="text-foreground font-semibold">
            {formatCents(estimate.subtotalCents)} + GST
          </span>
        </div>
      </div>

      {/* Service Details - Expandable */}
      <details className="group pt-3 border-t border-border">
        <summary className="flex cursor-pointer list-none items-center justify-between hover:text-primary transition-colors [&::-webkit-details-marker]:hidden">
          <p className="text-[13px] text-muted-foreground font-medium">
            Full Service Details
          </p>
          <ChevronDown className="w-4 h-4 text-muted-foreground transition-transform group-open:rotate-180" />
        </summary>

        <div className="mt-3 text-[13px]">
          <BookingSummaryView
            summary={summary}
            groups={["cleaning", "instructions", "estimate"]}
          />
        </div>
      </details>

      {/* Actions */}
      {booking.status === "active" && (
        <div className="flex gap-2 pt-2">
          <ActionButton
            action={completeBookingAction.bind(null, booking.id)}
            className="flex-1"
          >
            <CheckCircle className="hidden w-4 h-4 sm:block" />
            Complete
          </ActionButton>
          <ActionButton
            action={cancelBookingAction.bind(null, booking.id)}
            confirmMessage="Cancel this booking?"
            variant="destructive"
            className="flex-1"
          >
            <XCircle className="hidden w-4 h-4 sm:block" />
            Cancel
          </ActionButton>
        </div>
      )}
    </div>
  );
}
