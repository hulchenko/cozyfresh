"use client";

import { useState, useEffect } from "react";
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
import { signOut } from "next-auth/react";
import { Booking, ManualDayBlock } from "@/types/database";
import { formatEstimatedTime } from "@/lib/pricing-calculator";
import { Input } from "@/components/ui/input";

type AdminSection = "bookings" | "calendar";
type BookingStatusTab = "active" | "completed" | "cancelled";

export default function AdminDashboardPage() {
  const [section, setSection] = useState<AdminSection>("bookings");
  const [bookingStatusTab, setBookingStatusTab] =
    useState<BookingStatusTab>("active");
  const [allBookings, setAllBookings] = useState<{
    active: Booking[];
    completed: Booking[];
    cancelled: Booking[];
  }>({
    active: [],
    completed: [],
    cancelled: [],
  });
  const [tabCounts, setTabCounts] = useState({
    active: 0,
    completed: 0,
    cancelled: 0,
  });
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [expandedCards, setExpandedCards] = useState<Set<string>>(new Set());
  const [manualBlocks, setManualBlocks] = useState<ManualDayBlock[]>([]);
  const [manualBlocksLoading, setManualBlocksLoading] = useState(true);
  const [newBlockDate, setNewBlockDate] = useState("");
  const [newBlockNote, setNewBlockNote] = useState("");
  const [manualBlockError, setManualBlockError] = useState<string | null>(null);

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

  const fetchManualBlocks = async () => {
    setManualBlocksLoading(true);
    setManualBlockError(null);
    try {
      const merged = new Map<string, ManualDayBlock>();
      const now = new Date();
      for (let i = 0; i < 3; i++) {
        const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
        const year = d.getFullYear();
        const month = d.getMonth() + 1;
        const res = await fetch(
          `/api/admin/manual-day-blocks?year=${year}&month=${month}`
        );
        if (!res.ok) continue;
        const data = await res.json();
        for (const b of data.blocks as ManualDayBlock[]) {
          merged.set(b.id, b);
        }
      }
      setManualBlocks(
        Array.from(merged.values()).sort((a, b) =>
          a.booking_date.localeCompare(b.booking_date)
        )
      );
    } catch (e) {
      console.error("Failed to fetch manual day blocks:", e);
    } finally {
      setManualBlocksLoading(false);
    }
  };

  const handleAddManualBlock = async () => {
    if (!newBlockDate) {
      setManualBlockError("Pick a date first.");
      return;
    }
    setManualBlockError(null);
    setActionLoading("manual-add");
    try {
      const res = await fetch("/api/admin/manual-day-blocks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          booking_date: newBlockDate,
          note: newBlockNote.trim() || null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setManualBlockError(
          (data.error as string) || "Could not add busy day."
        );
        return;
      }
      setNewBlockDate("");
      setNewBlockNote("");
      await fetchManualBlocks();
    } catch (e) {
      console.error(e);
      setManualBlockError("Could not add busy day.");
    } finally {
      setActionLoading(null);
    }
  };

  const handleRemoveManualBlock = async (id: string) => {
    if (
      !confirm(
        "Remove this busy day? Website customers will be able to book it again."
      )
    )
      return;
    setActionLoading(id);
    setManualBlockError(null);
    try {
      const res = await fetch(`/api/admin/manual-day-blocks?id=${id}`, {
        method: "DELETE",
      });
      if (res.ok) await fetchManualBlocks();
    } catch (e) {
      console.error(e);
    } finally {
      setActionLoading(null);
    }
  };

  // Fetch all bookings once on initial load
  const fetchAllBookings = async () => {
    setLoading(true);
    try {
      const [activeRes, completedRes, cancelledRes] = await Promise.all([
        fetch("/api/admin/bookings?status=active"),
        fetch("/api/admin/bookings?status=completed"),
        fetch("/api/admin/bookings?status=cancelled"),
      ]);

      const activeData = activeRes.ok
        ? await activeRes.json()
        : { bookings: [] };
      const completedData = completedRes.ok
        ? await completedRes.json()
        : { bookings: [] };
      const cancelledData = cancelledRes.ok
        ? await cancelledRes.json()
        : { bookings: [] };

      const bookings = {
        active: activeData.bookings || [],
        completed: completedData.bookings || [],
        cancelled: cancelledData.bookings || [],
      };

      setAllBookings(bookings);
      setTabCounts({
        active: bookings.active.length,
        completed: bookings.completed.length,
        cancelled: bookings.cancelled.length,
      });
    } catch (error) {
      console.error("Failed to fetch bookings:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllBookings();
    fetchManualBlocks();
  }, []);

  const bookings = allBookings[bookingStatusTab];

  // Complete booking
  const handleComplete = async (id: string) => {
    setActionLoading(id);
    try {
      const response = await fetch("/api/admin/bookings/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      if (response.ok) {
        // Refetch all bookings after completing
        await fetchAllBookings();
      }
    } catch (error) {
      console.error("Failed to complete booking:", error);
    } finally {
      setActionLoading(null);
    }
  };

  // Cancel booking
  const handleCancel = async (id: string) => {
    if (!confirm("Are you sure you want to cancel this booking?")) return;

    setActionLoading(id);
    try {
      const response = await fetch("/api/admin/bookings/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      if (response.ok) {
        // Refetch all bookings after cancelling
        await fetchAllBookings();
      }
    } catch (error) {
      console.error("Failed to cancel booking:", error);
    } finally {
      setActionLoading(null);
    }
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
    <div className="min-h-screen bg-dark-bg">
      {/* Fixed Admin Header - Below Global Nav */}
      <div className="fixed top-16 lg:top-[72px] left-0 right-0 z-40 bg-dark-elevated border-b border-dark-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header Row */}
          <div className="flex items-center justify-between py-4 border-b border-dark-border">
            <h1 className="text-xl sm:text-2xl font-bold text-light-text">
              Admin Dashboard
            </h1>
            <Button
              variant="outline"
              size="lg"
              onClick={() => signOut({ callbackUrl: "/" })}
              className="flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              <span className="sm:inline">Sign Out</span>
            </Button>
          </div>

          {/* Primary: Bookings vs Calendar */}
          <div className="flex flex-wrap gap-2 py-3 border-b border-dark-border">
            <button
              type="button"
              onClick={() => setSection("bookings")}
              className={`flex-1 sm:flex-none sm:min-w-[140px] py-2.5 px-4 rounded-md font-semibold text-sm sm:text-base transition-colors ${
                section === "bookings"
                  ? "bg-neon-mint-500/20 text-neon-mint-400 ring-1 ring-neon-mint-500/40"
                  : "bg-dark-surface text-light-muted hover:bg-dark-bg hover:text-light-text"
              }`}
            >
              Bookings
            </button>
            <button
              type="button"
              onClick={() => setSection("calendar")}
              className={`flex-1 sm:flex-none sm:min-w-[140px] py-2.5 px-4 rounded-md font-semibold text-sm sm:text-base transition-colors ${
                section === "calendar"
                  ? "bg-amber-500/20 text-amber-400 ring-1 ring-amber-500/40"
                  : "bg-dark-surface text-light-muted hover:bg-dark-bg hover:text-light-text"
              }`}
            >
              Calendar
              {manualBlocks.length > 0 && (
                <span className="ml-2 px-2 py-0.5 rounded-full text-xs bg-white/15">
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
                className={`flex-1 sm:flex-none sm:min-w-[120px] py-2.5 px-4 rounded-md font-medium transition-colors ${
                  bookingStatusTab === "active"
                    ? "bg-green-600 text-white"
                    : "bg-dark-surface text-light-muted hover:bg-dark-bg hover:text-light-text"
                }`}
              >
                Active
                {tabCounts.active > 0 && (
                  <span className="ml-2 px-2 py-0.5 rounded-full text-xs bg-white/20">
                    {tabCounts.active}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setBookingStatusTab("completed")}
                className={`flex-1 sm:flex-none sm:min-w-[120px] py-2.5 px-4 rounded-md font-medium transition-colors ${
                  bookingStatusTab === "completed"
                    ? "bg-yellow-600 text-white"
                    : "bg-dark-surface text-light-muted hover:bg-dark-bg hover:text-light-text"
                }`}
              >
                Completed
                {tabCounts.completed > 0 && (
                  <span className="ml-2 px-2 py-0.5 rounded-full text-xs bg-white/20">
                    {tabCounts.completed}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setBookingStatusTab("cancelled")}
                className={`flex-1 sm:flex-none sm:min-w-[120px] py-2.5 px-4 rounded-md font-medium transition-colors ${
                  bookingStatusTab === "cancelled"
                    ? "bg-red-600 text-white"
                    : "bg-dark-surface text-light-muted hover:bg-dark-bg hover:text-light-text"
                }`}
              >
                Cancelled
                {tabCounts.cancelled > 0 && (
                  <span className="ml-2 px-2 py-0.5 rounded-full text-xs bg-white/20">
                    {tabCounts.cancelled}
                  </span>
                )}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Content — clears fixed global nav (64px on mobile, 72px on desktop) + admin header (two tab rows when Bookings); generous pt avoids clipping on small screens */}
      <div
        className={
          section === "bookings"
            ? "pt-[360px] lg:pt-[380px] pb-8"
            : "pt-[240px] lg:pt-[260px] pb-8"
        }
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-2">
          {section === "calendar" ? (
            <div className="bg-dark-elevated border border-dark-border rounded-lg p-4 sm:p-6">
              <div className="flex items-center gap-2 text-light-text mb-4">
                <Ban className="w-5 h-5 text-amber-500 flex-shrink-0" />
                <h2 className="text-lg font-semibold">Mark busy days</h2>
              </div>
              <p className="text-sm text-light-muted mb-4">
                You cannot mark a date busy if it already has any active website
                booking—check the Bookings tab first.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 sm:items-end mb-6">
                <div className="w-full sm:flex-1 sm:min-w-0">
                  <label className="block text-xs text-light-subtle mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    value={newBlockDate}
                    onChange={(e) => setNewBlockDate(e.target.value)}
                    className="h-9 w-full rounded-md border border-dark-border bg-dark-surface px-3 py-1 text-base text-light-text focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                    style={{
                      colorScheme: "dark",
                      display: "block",
                      boxSizing: "border-box",
                      outline: "4px solid red",
                    }}
                  />
                </div>
                <div className="w-full sm:flex-[2] sm:min-w-0">
                  <label className="block text-xs text-light-subtle mb-1">
                    Note (optional)
                  </label>
                  <Input
                    type="text"
                    placeholder="e.g. Instagram, Facebook Messenger, Phone"
                    value={newBlockNote}
                    onChange={(e) => setNewBlockNote(e.target.value)}
                    className="w-full max-w-full bg-dark-surface border-dark-border text-light-text"
                  />
                </div>
                <Button
                  type="button"
                  size="lg"
                  onClick={handleAddManualBlock}
                  disabled={actionLoading === "manual-add"}
                  className="w-full sm:w-auto shrink-0"
                >
                  {actionLoading === "manual-add" ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    "Mark day busy"
                  )}
                </Button>
              </div>
              {manualBlockError && (
                <p className="text-sm text-red-400 mb-4">{manualBlockError}</p>
              )}

              {manualBlocksLoading ? (
                <div className="flex justify-center py-6">
                  <Loader2 className="w-6 h-6 animate-spin text-neon-mint-500" />
                </div>
              ) : manualBlocks.length === 0 ? (
                <p className="text-sm text-light-muted">No days marked busy.</p>
              ) : (
                <ul className="divide-y divide-dark-border border border-dark-border rounded-md overflow-hidden">
                  {manualBlocks.map((block) => (
                    <li
                      key={block.id}
                      className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-3 py-3 bg-dark-surface/50"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-light-text">
                          {formatDate(block.booking_date)}
                        </p>
                        {block.note && (
                          <p className="text-sm text-light-muted truncate">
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
          ) : loading ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-neon-mint-500" />
            </div>
          ) : bookings.length === 0 ? (
            <div className="text-center py-12">
              <Calendar className="w-16 h-16 text-light-subtle mx-auto mb-4" />
              <p className="text-light-muted">
                No {bookingStatusTab} bookings found
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 items-start">
              {bookings.map((booking) => (
                <div
                  key={booking.id}
                  className="bg-dark-elevated border border-dark-border rounded-lg p-4 sm:p-6 space-y-4 h-fit"
                >
                  {/* Date */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-neon-mint-500 mb-1">
                        <Calendar className="w-4 h-4 flex-shrink-0" />
                        <span className="font-semibold truncate">
                          {formatDate(booking.booking_date)}
                        </span>
                      </div>
                      <div className="space-y-0.5 text-xs text-light-subtle">
                        <p>
                          Booked on{" "}
                          {new Date(booking.created_at).toLocaleDateString()}
                        </p>
                        {booking.square_invoice_number && (
                          <p className="text-light-muted">
                            Square Invoice ID: {booking.square_invoice_number}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Customer Info */}
                  <div className="space-y-2 text-sm">
                    <div className="flex items-start gap-2">
                      <User className="w-4 h-4 text-light-muted mt-0.5 flex-shrink-0" />
                      <span className="text-light-text truncate">
                        {booking.customer_name}
                      </span>
                    </div>

                    <div className="flex items-start gap-2 min-w-0">
                      <Mail className="w-4 h-4 text-light-muted mt-0.5 flex-shrink-0" />
                      <a
                        href={`mailto:${booking.customer_email}`}
                        className="text-neon-mint-500 hover:underline truncate block"
                      >
                        {booking.customer_email}
                      </a>
                    </div>

                    <div className="flex items-start gap-2">
                      <Phone className="w-4 h-4 text-light-muted mt-0.5 flex-shrink-0" />
                      <a
                        href={`tel:${booking.customer_phone}`}
                        className="text-neon-mint-500 hover:underline"
                      >
                        {booking.customer_phone}
                      </a>
                    </div>

                    <div className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-light-muted mt-0.5 flex-shrink-0" />
                      <span className="text-light-text break-words">
                        {booking.customer_address}
                      </span>
                    </div>

                    <div className="flex items-start gap-2">
                      <DollarSign className="w-4 h-4 text-light-muted mt-0.5 flex-shrink-0" />
                      <span className="text-light-text font-semibold">
                        ${booking.estimated_subtotal} (excl. GST)
                      </span>
                    </div>
                  </div>

                  {/* Service Details - Expandable */}
                  <div className="pt-3 border-t border-dark-border">
                    <button
                      onClick={() => toggleExpanded(booking.id)}
                      className="flex items-center justify-between w-full text-left hover:text-neon-mint-500 transition-colors"
                    >
                      <p className="text-xs text-light-subtle font-medium">
                        Full Service Details
                      </p>
                      {expandedCards.has(booking.id) ? (
                        <ChevronUp className="w-4 h-4 text-light-subtle" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-light-subtle" />
                      )}
                    </button>

                    {expandedCards.has(booking.id) && (
                      <div className="mt-3 text-xs space-y-3">
                        {/* Property Layout */}
                        <div>
                          <p className="text-light-subtle font-medium mb-1">
                            Property Layout
                          </p>
                          <div className="text-light-muted space-y-0.5 pl-2">
                            <p>
                              Type:{" "}
                              <span className="text-light-text capitalize">
                                {booking.service_type.replace("-", " ")}
                              </span>
                            </p>
                            <p>
                              Size:{" "}
                              <span className="text-light-text">
                                {booking.square_footage} sq ft
                              </span>
                            </p>
                            <p>
                              Bedrooms:{" "}
                              <span className="text-light-text">
                                {booking.bedrooms}
                              </span>
                            </p>
                            <p>
                              Bathrooms:{" "}
                              <span className="text-light-text">
                                {booking.bathrooms}
                              </span>
                            </p>
                            <p>
                              Kitchens:{" "}
                              <span className="text-light-text">
                                {booking.kitchens}
                              </span>
                            </p>
                            <p>
                              Windows:{" "}
                              <span className="text-light-text">
                                {booking.windows}
                              </span>
                            </p>
                            {booking.pet_hair_level !== "none" && (
                              <p>
                                Pet Hair:{" "}
                                <span className="text-light-text capitalize">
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
                            <p className="text-light-subtle font-medium mb-1">
                              Add-Ons
                            </p>
                            <div className="text-light-muted space-y-0.5 pl-2">
                              {booking.has_basement && <p>• Basement</p>}
                              {booking.has_ceiling_fans && (
                                <p>• Ceiling Fans</p>
                              )}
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
                            <p className="text-light-subtle font-medium mb-1">
                              Deep Cleaning
                            </p>
                            <div className="text-light-muted space-y-0.5 pl-2">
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
                              <p className="text-light-subtle font-medium mb-1">
                                Upholstery Cleaning
                              </p>
                              <div className="text-light-muted space-y-0.5 pl-2">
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
                            <p className="text-light-subtle font-medium mb-1">
                              Special Instructions
                            </p>
                            <div className="text-light-muted space-y-0.5 pl-2">
                              {booking.parking_instructions && (
                                <p>
                                  Parking:{" "}
                                  <span className="text-light-text">
                                    {booking.parking_instructions}
                                  </span>
                                </p>
                              )}
                              {booking.access_details && (
                                <p>
                                  Access:{" "}
                                  <span className="text-light-text">
                                    {booking.access_details}
                                  </span>
                                </p>
                              )}
                              {booking.additional_notes && (
                                <p>
                                  Notes:{" "}
                                  <span className="text-light-text">
                                    {booking.additional_notes}
                                  </span>
                                </p>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Pricing */}
                        <div>
                          <p className="text-light-subtle font-medium mb-1">
                            Pricing
                          </p>
                          <div className="text-light-muted space-y-0.5 pl-2">
                            <p>
                              Estimated Time:{" "}
                              <span className="text-light-text">
                                {formatEstimatedTime(booking.billable_hours)}
                              </span>
                            </p>
                            <p>
                              Subtotal:{" "}
                              <span className="text-light-text">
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
