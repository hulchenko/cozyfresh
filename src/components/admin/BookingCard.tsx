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
import { AdminBookingSummary } from "@/components/admin/AdminBookingSummary";
import { businessDate, formatDate } from "@/lib/business-calendar";
import { describeBooking } from "@/lib/booking-presentation";
import { CITY_LABELS } from "@/lib/pricing-config";
import type { Booking } from "@/types/database";
import { Text } from "@/components/ui/text";

export function BookingCard({ booking }: { booking: Booking }) {
  const { visit, price, groups } = describeBooking(booking);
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
            <Calendar className="w-4 h-4 shrink-0" />
            <span className="font-semibold truncate">
              {formatDate(booking.booking_date, "full")}
            </span>
          </div>
          <Text role="small" as="div" className="space-y-0.5">
            <p>
              Booked on{" "}
              {formatDate(businessDate(new Date(booking.created_at)), "full")}
            </p>
          </Text>
        </div>
      </div>

      {warnings.length > 0 && (
        <Text
          role="small"
          as="ul"
          className="space-y-1 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-destructive"
          ariaRole="status"
        >
          {warnings.map((warning) => (
            <li key={String(warning)}>{warning}</li>
          ))}
        </Text>
      )}

      {/* Customer Info */}
      <Text role="small" as="div" className="space-y-2 text-inherit">
        <div className="flex items-start gap-2">
          <User className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
          <span className="text-foreground truncate">
            {booking.customer_name}
          </span>
        </div>

        <div className="flex items-start gap-2 min-w-0">
          <Mail className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
          <a
            href={`mailto:${booking.customer_email}`}
            className="text-primary hover:underline truncate block"
          >
            {booking.customer_email}
          </a>
        </div>

        <div className="flex items-start gap-2">
          <Phone className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
          <a
            href={`tel:${booking.customer_phone}`}
            className="text-primary hover:underline"
          >
            {booking.customer_phone}
          </a>
        </div>

        <div className="flex items-start gap-2">
          <MapPin className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
          <span className="text-foreground wrap-break-word">
            {booking.customer_address}
            {booking.city && ` · ${CITY_LABELS[booking.city]}`}
          </span>
        </div>

        {visit.repeat && (
          <div className="flex items-start gap-2">
            <Repeat className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
            <span className="font-bold text-accent-foreground">
              Repeats {visit.repeat.toLowerCase()}
            </span>
          </div>
        )}

        <div className="flex items-start gap-2">
          <DollarSign className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
          <span className="text-foreground font-semibold">
            {price.lines[0].value} + GST
          </span>
        </div>
      </Text>

      {/* Service Details - Expandable */}
      <details className="group pt-3 border-t border-border">
        <summary className="flex cursor-pointer list-none items-center justify-between hover:text-primary transition-colors [&::-webkit-details-marker]:hidden">
          <Text role="small" className="font-medium">
            Full Service Details
          </Text>
          <ChevronDown className="w-4 h-4 text-muted-foreground transition-transform group-open:rotate-180" />
        </summary>

        <Text role="small" as="div" className="mt-3 text-inherit">
          <AdminBookingSummary
            groups={[groups.cleaning, groups.instructions]}
            price={price}
          />
        </Text>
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
