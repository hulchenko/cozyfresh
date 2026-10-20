"use client";

import { getServiceTypeLabel } from "@/lib/booking-utils";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import {
  Loader2,
  CheckCircle,
  XCircle,
  LogOut,
  Calendar,
  MapPin,
  User,
  Phone,
  Mail,
  DollarSign,
  ChevronDown,
  ChevronUp,
  Ban,
} from "lucide-react";
import {
  addManualBlockAction,
  cancelBookingAction,
  completeBookingAction,
  logoutAdmin,
  removeManualBlockAction,
} from "@/actions/admin";
import { Booking, ManualDayBlock } from "@/types/database";
import { formatEstimatedTime } from "@/lib/pricing-calculator";
import { formatHomeSize } from "@/lib/pricing-config";
import { BusyDayForm } from "@/components/admin/BusyDayForm";

type AdminSection = "bookings" | "calendar";
type BookingStatusTab = "active" | "completed" | "cancelled";

interface AdminDashboardProps {
  bookings: Record<BookingStatusTab, Booking[]>;
  manualBlocks: ManualDayBlock[];
}

export function AdminDashboard({
  bookings: allBookings,
  manualBlocks,
}: AdminDashboardProps) {
  const [section, setSection] = useState<AdminSection>("bookings");
  const [bookingStatusTab, setBookingStatusTab] =
    useState<BookingStatusTab>("active");
  const [, startTransition] = useTransition();
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [expandedCards, setExpandedCards] = useState<Set<string>>(new Set());
  const [busyFormKey, setBusyFormKey] = useState(0);
  const [manualBlockError, setManualBlockError] = useState<string | null>(null);

  const tabCounts = {
    active: allBookings.active.length,
    completed: allBookings.completed.length,
    cancelled: allBookings.cancelled.length,
  };
  const bookings = allBookings[bookingStatusTab];

  const toggleExpanded = (id: string) => {
    setExpandedCards((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  // Runs a server action; the action revalidates the dashboard so the
  // refreshed data arrives with the same transition.
  const runAction = (
    key: string,
    action: () => Promise<{ error?: string }>,
    onError: (message: string) => void = (message) => alert(message)
  ) => {
    setActionLoading(key);
    startTransition(async () => {
      try {
        const result = await action();
        if (result.error) onError(result.error);
      } catch (error) {
        console.error("[Admin Dashboard] Action failed:", error);
        onError("Something went wrong. Please try again.");
      } finally {
        setActionLoading(null);
      }
    });
  };

  const handleAddManualBlock = (date: string, note: string) => {
    setManualBlockError(null);
    runAction(
      "manual-add",
      async () => {
        const result = await addManualBlockAction(date, note || null);
        // Remount the form so it resets to its defaults.
        if (!result.error) setBusyFormKey((key) => key + 1);
        return result;
      },
      setManualBlockError
    );
  };

  const handleRemoveManualBlock = (id: string) => {
    if (
      !confirm(
        "Remove this busy day? Website customers will be able to book it again."
      )
    )
      return;
    setManualBlockError(null);
    runAction(id, () => removeManualBlockAction(id), setManualBlockError);
  };

  const handleComplete = (id: string) => {
    runAction(id, () => completeBookingAction(id));
  };

  const handleCancel = (id: string) => {
    if (!confirm("Are you sure you want to cancel this booking?")) return;
    runAction(id, () => cancelBookingAction(id));
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr + "T00:00:00").toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Fixed Admin Header - Below Global Nav */}
      <div className="sticky top-0 z-40 bg-muted border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header Row */}
          <div className="flex items-center justify-between py-4 border-b border-border">
            <h1 className="text-xl font-bold text-foreground">
              Admin Dashboard
            </h1>
            <Button
              variant="outline"
              size="lg"
              onClick={() => logoutAdmin()}
              className="flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              <span className="sm:inline">Sign Out</span>
            </Button>
          </div>

          {/* Primary: Bookings vs Calendar */}
          <div className="flex flex-wrap gap-2 py-3 border-b border-border">
            <button
              type="button"
              onClick={() => setSection("bookings")}
              className={`flex-1 sm:flex-none sm:min-w-[140px] py-2.5 px-4 rounded-md font-semibold text-[15px] transition-colors ${
                section === "bookings"
                  ? "border border-foreground bg-card text-foreground"
                  : "border border-transparent bg-card text-muted-foreground hover:bg-background hover:text-foreground"
              }`}
            >
              Bookings
            </button>
            <button
              type="button"
              onClick={() => setSection("calendar")}
              className={`flex-1 sm:flex-none sm:min-w-[140px] py-2.5 px-4 rounded-md font-semibold text-[15px] transition-colors ${
                section === "calendar"
                  ? "border border-foreground bg-card text-foreground"
                  : "border border-transparent bg-card text-muted-foreground hover:bg-background hover:text-foreground"
              }`}
            >
              Calendar
              {manualBlocks.length > 0 && (
                <span className="ml-2 px-2 py-0.5 rounded-full text-xs font-semibold bg-muted">
                  {manualBlocks.length}
                </span>
              )}
            </button>
          </div>

          {/* Secondary: booking status (only under Bookings) */}
          {section === "bookings" && (
            <div className="flex flex-wrap gap-2 py-3">
              <button
                type="button"
                onClick={() => setBookingStatusTab("active")}
                className={`flex-1 sm:flex-none sm:min-w-[120px] py-2.5 px-4 rounded-md font-medium text-[15px] transition-colors ${
                  bookingStatusTab === "active"
                    ? "bg-green-600 text-white"
                    : "bg-card text-muted-foreground hover:bg-background hover:text-foreground"
                }`}
              >
                Active
                {tabCounts.active > 0 && (
                  <span className="ml-2 px-2 py-0.5 rounded-full text-xs font-semibold bg-white/20">
                    {tabCounts.active}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setBookingStatusTab("completed")}
                className={`flex-1 sm:flex-none sm:min-w-[120px] py-2.5 px-4 rounded-md font-medium text-[15px] transition-colors ${
                  bookingStatusTab === "completed"
                    ? "bg-yellow-600 text-white"
                    : "bg-card text-muted-foreground hover:bg-background hover:text-foreground"
                }`}
              >
                Completed
                {tabCounts.completed > 0 && (
                  <span className="ml-2 px-2 py-0.5 rounded-full text-xs font-semibold bg-white/20">
                    {tabCounts.completed}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setBookingStatusTab("cancelled")}
                className={`flex-1 sm:flex-none sm:min-w-[120px] py-2.5 px-4 rounded-md font-medium text-[15px] transition-colors ${
                  bookingStatusTab === "cancelled"
                    ? "bg-red-600 text-white"
                    : "bg-card text-muted-foreground hover:bg-background hover:text-foreground"
                }`}
              >
                Cancelled
                {tabCounts.cancelled > 0 && (
                  <span className="ml-2 px-2 py-0.5 rounded-full text-xs font-semibold bg-white/20">
                    {tabCounts.cancelled}
                  </span>
                )}
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="pt-4 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-2">
          {section === "calendar" ? (
            <div className="bg-muted border border-border rounded-lg p-4 sm:p-6">
              <div className="flex items-center gap-2 text-foreground mb-4">
                <Ban className="w-5 h-5 text-amber-500 flex-shrink-0" />
                <h2 className="text-lg font-semibold">Blocked days</h2>
              </div>
              <BusyDayForm
                key={busyFormKey}
                bookedDates={allBookings.active.map((b) => b.booking_date)}
                blockedDates={manualBlocks.map((b) => b.booking_date)}
                pending={actionLoading === "manual-add"}
                onSubmit={handleAddManualBlock}
              />
              <div className="mb-6" />
              {manualBlockError && (
                <p className="text-sm text-red-600 mb-4">{manualBlockError}</p>
              )}

              {manualBlocks.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No days marked busy.
                </p>
              ) : (
                <ul className="divide-y divide-border border border-border rounded-md overflow-hidden">
                  {manualBlocks.map((block) => (
                    <li
                      key={block.id}
                      className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-3 py-3 bg-card/50"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-foreground">
                          {formatDate(block.booking_date)}
                        </p>
                        {block.note && (
                          <p className="text-sm text-muted-foreground truncate">
                            {block.note}
                          </p>
                        )}
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleRemoveManualBlock(block.id)}
                        disabled={actionLoading === block.id}
                        className="shrink-0 self-start sm:self-center"
                      >
                        {actionLoading === block.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          "Remove"
                        )}
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : bookings.length === 0 ? (
            <div className="text-center py-12">
              <Calendar className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                No {bookingStatusTab} bookings found
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 items-start">
              {bookings.map((booking) => (
                <div
                  key={booking.id}
                  className="bg-muted border border-border rounded-lg p-4 sm:p-6 space-y-4 h-fit"
                >
                  {/* Date */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-primary mb-1">
                        <Calendar className="w-4 h-4 flex-shrink-0" />
                        <span className="font-semibold truncate">
                          {formatDate(booking.booking_date)}
                        </span>
                      </div>
                      <div className="space-y-0.5 text-[13px] text-muted-foreground">
                        <p>
                          Booked on{" "}
                          {new Date(booking.created_at).toLocaleDateString()}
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
                      onClick={() => toggleExpanded(booking.id)}
                      className="flex items-center justify-between w-full text-left hover:text-primary transition-colors"
                    >
                      <p className="text-[13px] text-muted-foreground font-medium">
                        Full Service Details
                      </p>
                      {expandedCards.has(booking.id) ? (
                        <ChevronUp className="w-4 h-4 text-muted-foreground" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-muted-foreground" />
                      )}
                    </button>

                    {expandedCards.has(booking.id) && (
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
                              <span className="text-foreground">
                                {booking.bedrooms}
                              </span>
                            </p>
                            <p>
                              Bathrooms:{" "}
                              <span className="text-foreground">
                                {booking.bathrooms}
                              </span>
                            </p>
                            <p>
                              Kitchens:{" "}
                              <span className="text-foreground">
                                {booking.kitchens}
                              </span>
                            </p>
                            <p>
                              Windows:{" "}
                              <span className="text-foreground">
                                {booking.windows}
                              </span>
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
                            <p className="text-muted-foreground font-medium mb-1">
                              Add-Ons
                            </p>
                            <div className="text-muted-foreground space-y-0.5 pl-2">
                              {booking.has_basement && <p>• Basement</p>}
                              {booking.has_laundry_room && (
                                <p>• Laundry Room</p>
                              )}
                              {booking.staircases > 0 && (
                                <p>• Staircases: {booking.staircases}</p>
                              )}
                              {booking.blinds_windows > 0 && (
                                <p>
                                  • Blinds/Curtains: {booking.blinds_windows}{" "}
                                  windows
                                </p>
                              )}
                              {booking.bedsheet_changes > 0 && (
                                <p>
                                  • Bed Sheet Changes:{" "}
                                  {booking.bedsheet_changes}
                                </p>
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
                                  <p>
                                    • 1-Seater:{" "}
                                    {booking.furniture_cleaning.oneSeater}
                                  </p>
                                )}
                                {booking.furniture_cleaning.twoSeater > 0 && (
                                  <p>
                                    • 2-Seater:{" "}
                                    {booking.furniture_cleaning.twoSeater}
                                  </p>
                                )}
                                {booking.furniture_cleaning.threeSeater > 0 && (
                                  <p>
                                    • 3-Seater:{" "}
                                    {booking.furniture_cleaning.threeSeater}
                                  </p>
                                )}
                                {booking.furniture_cleaning.chair > 0 && (
                                  <p>
                                    • Chair: {booking.furniture_cleaning.chair}
                                  </p>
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
                  {bookingStatusTab === "active" && (
                    <div className="flex gap-2 pt-2">
                      <Button
                        size="lg"
                        onClick={() => handleComplete(booking.id)}
                        disabled={actionLoading === booking.id}
                        className="flex-1"
                      >
                        {actionLoading === booking.id ? (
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
                        onClick={() => handleCancel(booking.id)}
                        disabled={actionLoading === booking.id}
                        className="flex-1"
                      >
                        {actionLoading === booking.id ? (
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
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
