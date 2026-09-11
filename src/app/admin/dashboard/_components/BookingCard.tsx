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
    <div className="bg-popover border border-border rounded-lg p-4 sm:p-6 space-y-4 h-fit">
      {/* Date */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-primary mb-1">
            <Calendar className="w-4 h-4 flex-shrink-0" />
            <span className="font-semibold truncate">
              {formatDate(booking.booking_date)}
            </span>
          </div>
          <div className="space-y-0.5 text-xs text-muted-foreground">
            <p>
              Booked on {new Date(booking.created_at).toLocaleDateString()}
            </p>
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
          </span>
        </div>

        <div className="flex items-start gap-2">
          <DollarSign className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
          <span className="text-foreground font-semibold">
            ${booking.estimated_subtotal} (excl. GST)
          </span>
        </div>
      </div>

      {/* Service Details - Expandable */}
      <div className="pt-3 border-t border-border">
        <button
          onClick={onToggleExpand}
          className="flex items-center justify-between w-full text-left hover:text-primary transition-colors"
        >
          <p className="text-xs text-muted-foreground font-medium">
            Full Service Details
          </p>
          {expanded ? (
            <ChevronUp className="w-4 h-4 text-muted-foreground" />
          ) : (
            <ChevronDown className="w-4 h-4 text-muted-foreground" />
          )}
        </button>

        {expanded && (
          <div className="mt-3 text-xs space-y-3">
            {/* Property Layout */}
            <div>
              <p className="text-muted-foreground font-medium mb-1">
                Property Layout
              </p>
              <div className="text-muted-foreground space-y-0.5 pl-2">
                <p>
                  Type:{" "}
                  <span className="text-foreground capitalize">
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
                    <span className="text-foreground capitalize">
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
                <p className="text-muted-foreground font-medium mb-1">
                  Add-Ons
                </p>
                <div className="text-muted-foreground space-y-0.5 pl-2">
                  {booking.has_basement && <p>• Basement</p>}
                  {booking.has_ceiling_fans && <p>• Ceiling Fans</p>}
                  {booking.has_laundry_room && <p>• Laundry Room</p>}
                  {booking.staircases > 0 && (
                    <p>• Staircases: {booking.staircases}</p>
                  )}
                  {booking.blinds_windows > 0 && (
                    <p>
                      • Blinds/Curtains: {booking.blinds_windows} windows
                    </p>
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
                <p className="text-muted-foreground font-medium mb-1">
                  Deep Cleaning
                </p>
                <div className="text-muted-foreground space-y-0.5 pl-2">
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
              <p className="text-muted-foreground font-medium mb-1">
                Pricing
              </p>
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
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <CheckCircle className="hidden w-4 h-4 sm:block" />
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
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <XCircle className="hidden w-4 h-4 sm:block" />
                <span className="sm:inline">Cancel</span>
              </>
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
