import {
  Loader2,
  CheckCircle,
  XCircle,
  Calendar,
  MapPin,
  User,
  Phone,
  Mail,
  DollarSign,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Booking } from "@/types/database";
import { formatEstimatedTime } from "@/lib/pricing-calculator";

type BookingCardProps = {
  booking: Booking;
  expanded: boolean;
  onToggleExpand: () => void;
  showActions: boolean;
  isActionLoading: boolean;
  onComplete: () => void;
  onCancel: () => void;
  formatDate: (dateStr: string) => string;
};

export function BookingCard({
  booking,
  expanded,
  onToggleExpand,
  showActions,
  isActionLoading,
  onComplete,
  onCancel,
  formatDate,
}: BookingCardProps) {
  return (
    <div className="h-fit space-y-4 rounded-lg border border-border bg-popover p-4 sm:p-6">
      {/* Date */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex items-center gap-2 text-primary">
            <Calendar className="h-4 w-4 flex-shrink-0" />
            <span className="truncate font-semibold">
              {formatDate(booking.booking_date)}
            </span>
          </div>
          <div className="space-y-0.5 text-xs text-muted-foreground">
            <p>Booked on {new Date(booking.created_at).toLocaleDateString()}</p>
            {booking.square_invoice_number && (
              <p className="text-muted-foreground">
                Square Invoice ID: {booking.square_invoice_number}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Customer Info */}
      <div className="space-y-2 text-sm">
        <div className="flex items-start gap-2">
          <User className="mt-0.5 h-4 w-4 flex-shrink-0 text-muted-foreground" />
          <span className="truncate text-foreground">
            {booking.customer_name}
          </span>
        </div>

        <div className="flex min-w-0 items-start gap-2">
          <Mail className="mt-0.5 h-4 w-4 flex-shrink-0 text-muted-foreground" />
          <a
            href={`mailto:${booking.customer_email}`}
            className="block truncate text-primary hover:underline"
          >
            {booking.customer_email}
          </a>
        </div>

        <div className="flex items-start gap-2">
          <Phone className="mt-0.5 h-4 w-4 flex-shrink-0 text-muted-foreground" />
          <a
            href={`tel:${booking.customer_phone}`}
            className="text-primary hover:underline"
          >
            {booking.customer_phone}
          </a>
        </div>

        <div className="flex items-start gap-2">
          <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-muted-foreground" />
          <span className="break-words text-foreground">
            {booking.customer_address}
          </span>
        </div>

        <div className="flex items-start gap-2">
          <DollarSign className="mt-0.5 h-4 w-4 flex-shrink-0 text-muted-foreground" />
          <span className="font-semibold text-foreground">
            ${booking.estimated_subtotal} (excl. GST)
          </span>
        </div>
      </div>

      {/* Service Details - Expandable */}
      <div className="border-t border-border pt-3">
        <button
          onClick={onToggleExpand}
          className="flex w-full items-center justify-between text-left transition-colors hover:text-primary"
        >
          <p className="text-xs font-medium text-muted-foreground">
            Full Service Details
          </p>
          {expanded ? (
            <ChevronUp className="h-4 w-4 text-muted-foreground" />
          ) : (
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          )}
        </button>

        {expanded && (
          <div className="mt-3 space-y-3 text-xs">
            {/* Property Layout */}
            <div>
              <p className="mb-1 font-medium text-muted-foreground">
                Property Layout
              </p>
              <div className="space-y-0.5 pl-2 text-muted-foreground">
                <p>
                  Type:{" "}
                  <span className="capitalize text-foreground">
                    {booking.service_type.replace("-", " ")}
                  </span>
                </p>
                <p>
                  Size:{" "}
                  <span className="text-foreground">
                    {booking.square_footage} sq ft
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
                <p>
                  Kitchens:{" "}
                  <span className="text-foreground">{booking.kitchens}</span>
                </p>
                <p>
                  Windows:{" "}
                  <span className="text-foreground">{booking.windows}</span>
                </p>
                {booking.pet_hair_level !== "none" && (
                  <p>
                    Pet Hair:{" "}
                    <span className="capitalize text-foreground">
                      {booking.pet_hair_level}
                    </span>
                  </p>
                )}
              </div>
            </div>

            {/* Add-Ons */}
            {(booking.has_basement ||
              booking.has_ceiling_fans ||
              booking.has_laundry_room ||
              booking.staircases > 0 ||
              booking.blinds_windows > 0 ||
              booking.bedsheet_changes > 0) && (
              <div>
                <p className="mb-1 font-medium text-muted-foreground">
                  Add-Ons
                </p>
                <div className="space-y-0.5 pl-2 text-muted-foreground">
                  {booking.has_basement && <p>• Basement</p>}
                  {booking.has_ceiling_fans && <p>• Ceiling Fans</p>}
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
            {(booking.clean_fridge || booking.clean_oven) && (
              <div>
                <p className="mb-1 font-medium text-muted-foreground">
                  Deep Cleaning
                </p>
                <div className="space-y-0.5 pl-2 text-muted-foreground">
                  {booking.clean_fridge && <p>• Inside Fridge</p>}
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
                  <p className="mb-1 font-medium text-muted-foreground">
                    Upholstery Cleaning
                  </p>
                  <div className="space-y-0.5 pl-2 text-muted-foreground">
                    {booking.furniture_cleaning.oneSeater > 0 && (
                      <p>• 1-Seater: {booking.furniture_cleaning.oneSeater}</p>
                    )}
                    {booking.furniture_cleaning.twoSeater > 0 && (
                      <p>• 2-Seater: {booking.furniture_cleaning.twoSeater}</p>
                    )}
                    {booking.furniture_cleaning.threeSeater > 0 && (
                      <p>
                        • 3-Seater: {booking.furniture_cleaning.threeSeater}
                      </p>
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
                <p className="mb-1 font-medium text-muted-foreground">
                  Special Instructions
                </p>
                <div className="space-y-0.5 pl-2 text-muted-foreground">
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
              <p className="mb-1 font-medium text-muted-foreground">Pricing</p>
              <div className="space-y-0.5 pl-2 text-muted-foreground">
                <p>
                  Estimated Time:{" "}
                  <span className="text-foreground">
                    {formatEstimatedTime(booking.billable_hours)}
                  </span>
                </p>
                <p>
                  Subtotal:{" "}
                  <span className="text-foreground">
                    ${booking.estimated_subtotal} (excl. GST)
                  </span>
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Actions */}
      {showActions && (
        <div className="flex gap-2 pt-2">
          <Button
            size="lg"
            onClick={onComplete}
            disabled={isActionLoading}
            className="flex-1"
          >
            {isActionLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <CheckCircle className="hidden h-4 w-4 sm:block" />
                <span className="sm:inline">Complete</span>
              </>
            )}
          </Button>
          <Button
            size="lg"
            variant="destructive"
            onClick={onCancel}
            disabled={isActionLoading}
            className="flex-1"
          >
            {isActionLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <XCircle className="hidden h-4 w-4 sm:block" />
                <span className="sm:inline">Cancel</span>
              </>
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
