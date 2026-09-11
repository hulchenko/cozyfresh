"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, Calendar, Ban } from "lucide-react";
import { Booking, ManualDayBlock } from "@/types/database";
import { Input } from "@/components/ui/input";
import { AdminHeader } from "./_components/AdminHeader";
import { BookingCard } from "./_components/BookingCard";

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
    <div className="min-h-screen bg-background">
      <AdminHeader
        section={section}
        onSectionChange={setSection}
        manualBlockCount={manualBlocks.length}
        bookingStatusTab={bookingStatusTab}
        onBookingStatusTabChange={setBookingStatusTab}
        tabCounts={tabCounts}
      />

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
            <div className="bg-popover border border-border rounded-lg p-4 sm:p-6">
              <div className="flex items-center gap-2 text-foreground mb-4">
                <Ban className="w-5 h-5 text-amber-500 flex-shrink-0" />
                <h2 className="text-lg font-semibold">Mark busy days</h2>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                You cannot mark a date busy if it already has any active website
                booking—check the Bookings tab first.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 sm:items-end mb-6">
                <div className="w-full sm:flex-1 sm:min-w-0">
                  <label className="block text-xs text-muted-foreground mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    value={newBlockDate}
                    onChange={(e) => setNewBlockDate(e.target.value)}
                    className="border border-border bg-card text-foreground rounded-md"
                  />
                </div>
                <div className="w-full sm:flex-[2] sm:min-w-0">
                  <label className="block text-xs text-muted-foreground mb-1">
                    Note (optional)
                  </label>
                  <Input
                    type="text"
                    placeholder="e.g. Instagram, Facebook Messenger, Phone"
                    value={newBlockNote}
                    onChange={(e) => setNewBlockNote(e.target.value)}
                    className="w-full max-w-full bg-card border-border text-foreground"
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
                  <Loader2 className="w-6 h-6 animate-spin text-primary" />
                </div>
              ) : manualBlocks.length === 0 ? (
                <p className="text-sm text-muted-foreground">No days marked busy.</p>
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
          ) : loading ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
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
                <BookingCard
                  key={booking.id}
                  booking={booking}
                  expanded={expandedCards.has(booking.id)}
                  onToggleExpand={() => toggleExpanded(booking.id)}
                  showActions={bookingStatusTab === "active"}
                  isActionLoading={actionLoading === booking.id}
                  onComplete={() => handleComplete(booking.id)}
                  onCancel={() => handleCancel(booking.id)}
                  formatDate={formatDate}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
