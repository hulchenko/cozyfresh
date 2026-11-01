import {
  Calendar,
  CheckCircle,
  ChevronDown,
  DollarSign,
  Mail,
  MapPin,
  Phone,
  User,
  XCircle,
} from "lucide-react";
import { cancelBookingAction, completeBookingAction } from "@/actions/admin";
import { ActionButton } from "@/components/admin/ActionButton";
import {
  formatDateString,
  fridgeLabel,
  getServiceTypeLabel,
  mainFloorValue,
  businessDate,
} from "@/lib/booking-utils";
import {
  formatCents,
  formatEstimatedTime,
  storedEstimate,
} from "@/lib/pricing-calculator";
import { CITY_LABELS, formatHomeSize } from "@/lib/pricing-config";
import type { Booking } from "@/types/database";

export function BookingCard({ booking }: { booking: Booking }) {
  const estimate = storedEstimate(booking);
  const mainFloor = mainFloorValue(booking.main_floor);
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
              {formatDateString(booking.booking_date)}
            </span>
          </div>
          <div className="space-y-0.5 text-[13px] text-muted-foreground">
            <p>
              Booked on{" "}
              {formatDateString(businessDate(new Date(booking.created_at)))}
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

        <div className="flex items-start gap-2">
          <DollarSign className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
          <span className="text-foreground font-semibold">
            {formatCents(estimate.subtotalCents)} + GST
            {estimate.travelFeeCents > 0 &&
              ` (incl. ${formatCents(estimate.travelFeeCents)} travel)`}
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

        <div className="mt-3 text-[13px] space-y-3">
          {/* Property Layout */}
          <div>
            <p className="text-muted-foreground font-medium mb-1">
              Property Layout
            </p>
            <div className="text-muted-foreground space-y-0.5 pl-2">
              <p>
                Type:{" "}
                <span className="text-foreground">
                  {getServiceTypeLabel(booking.service_type)}
                </span>
              </p>
              <p>
                Size:{" "}
                <span className="text-foreground">
                  {formatHomeSize(booking.square_footage)}
                </span>
              </p>
              <p>
                Bedrooms:{" "}
                <span className="text-foreground">{booking.bedrooms}</span>
              </p>
              <p>
                Bathrooms:{" "}
                <span className="text-foreground">{booking.bathrooms}</span>
              </p>
              {mainFloor && (
                <p>
                  Main floor:{" "}
                  <span className="text-foreground">{mainFloor}</span>
                </p>
              )}
              <p>
                Windows:{" "}
                <span className="text-foreground">{booking.windows}</span>
              </p>
              {booking.pet_hair_level !== "none" && (
                <p>
                  Pet Hair:{" "}
                  <span className="text-foreground capitalize">
                    {booking.pet_hair_level}
                  </span>
                </p>
              )}
            </div>
          </div>

          {/* Add-Ons */}
          {(booking.has_basement ||
            booking.has_laundry_room ||
            booking.staircases > 0 ||
            booking.blinds_windows > 0 ||
            booking.bedsheet_changes > 0) && (
            <div>
              <p className="text-muted-foreground font-medium mb-1">Add-Ons</p>
              <div className="text-muted-foreground space-y-0.5 pl-2">
                {booking.has_basement && <p>• Basement</p>}
                {booking.has_laundry_room && <p>• Laundry Room</p>}
                {booking.staircases > 0 && (
                  <p>• Staircases: {booking.staircases}</p>
                )}
                {booking.blinds_windows > 0 && (
                  <p>• Blinds/Curtains: {booking.blinds_windows} windows</p>
                )}
                {booking.bedsheet_changes > 0 && (
                  <p>• Bed Sheet Changes: {booking.bedsheet_changes}</p>
                )}
              </div>
            </div>
          )}

          {/* Deep Cleaning */}
          {(fridgeLabel(booking.fridge) || booking.clean_oven) && (
            <div>
              <p className="text-muted-foreground font-medium mb-1">
                Deep Cleaning
              </p>
              <div className="text-muted-foreground space-y-0.5 pl-2">
                {fridgeLabel(booking.fridge) && (
                  <p>• {fridgeLabel(booking.fridge)}</p>
                )}
                {booking.clean_oven && <p>• Inside Oven</p>}
              </div>
            </div>
          )}

          {/* Furniture Cleaning */}
          {booking.furniture_cleaning &&
            (booking.furniture_cleaning.oneSeater > 0 ||
              booking.furniture_cleaning.twoSeater > 0 ||
              booking.furniture_cleaning.threeSeater > 0 ||
              booking.furniture_cleaning.chair > 0) && (
              <div>
                <p className="text-muted-foreground font-medium mb-1">
                  Upholstery Cleaning
                </p>
                <div className="text-muted-foreground space-y-0.5 pl-2">
                  {booking.furniture_cleaning.oneSeater > 0 && (
                    <p>• 1-Seater: {booking.furniture_cleaning.oneSeater}</p>
                  )}
                  {booking.furniture_cleaning.twoSeater > 0 && (
                    <p>• 2-Seater: {booking.furniture_cleaning.twoSeater}</p>
                  )}
                  {booking.furniture_cleaning.threeSeater > 0 && (
                    <p>• 3-Seater: {booking.furniture_cleaning.threeSeater}</p>
                  )}
                  {booking.furniture_cleaning.chair > 0 && (
                    <p>• Chair: {booking.furniture_cleaning.chair}</p>
                  )}
                </div>
              </div>
            )}

          {/* Special Instructions */}
          {(booking.parking_instructions ||
            booking.access_details ||
            booking.additional_notes) && (
            <div>
              <p className="text-muted-foreground font-medium mb-1">
                Special Instructions
              </p>
              <div className="text-muted-foreground space-y-0.5 pl-2">
                {booking.parking_instructions && (
                  <p>
                    Parking:{" "}
                    <span className="text-foreground">
                      {booking.parking_instructions}
                    </span>
                  </p>
                )}
                {booking.access_details && (
                  <p>
                    Access:{" "}
                    <span className="text-foreground">
                      {booking.access_details}
                    </span>
                  </p>
                )}
                {booking.additional_notes && (
                  <p>
                    Notes:{" "}
                    <span className="text-foreground">
                      {booking.additional_notes}
                    </span>
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Pricing */}
          <div>
            <p className="text-muted-foreground font-medium mb-1">Pricing</p>
            <div className="text-muted-foreground space-y-0.5 pl-2">
              <p>
                Estimated Time:{" "}
                <span className="text-foreground">
                  {formatEstimatedTime(booking.billable_hours)}
                </span>
              </p>
              <p>
                Subtotal:{" "}
                <span className="text-foreground">
                  {formatCents(estimate.subtotalCents)} before GST,{" "}
                  {formatCents(estimate.totalCents)} with GST
                </span>
              </p>
            </div>
          </div>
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
