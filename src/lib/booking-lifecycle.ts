import { randomUUID } from "node:crypto";
import { BookingSubmission, CleaningFrequency } from "@/types/booking";
import { Booking, BookingInsert } from "@/types/database";
import { calculateBookingPrice } from "@/lib/pricing-calculator";
import {
  StoreError,
  cancelBooking,
  claimReminder,
  completeBooking,
  countUpcomingBookings,
  createBooking as insertBooking,
  createManualDayBlock,
  deleteManualDayBlock,
  generateCancellationToken,
  getBookingById,
  getBookingByToken,
  getTomorrowBooking,
  markAdminNotified,
  markConfirmationSent,
  releaseReminder,
} from "@/lib/booking-store";
import { getCancelability } from "@/lib/cancellation";
import {
  sendAdminBookingNotification,
  sendAdminCancellationNotification,
  sendBookingConfirmation,
  sendCancellationEmail,
  sendReminderEmail,
} from "@/lib/email-service";
import { bookingSubmissionSchema } from "@/lib/validation";
import {
  buildBookingNotes,
  businessDate,
  getRecurringFrequency,
  isBookableDate,
  sortMainFloor,
} from "@/lib/booking-utils";

export {
  getBookingByToken,
  getBookingsByStatus,
  getManualDayBlocks,
  getUnavailableDates,
} from "@/lib/booking-store";

const MAX_UPCOMING_BOOKINGS_PER_CUSTOMER = 3;
const TOKEN_ATTEMPTS = 3;

export type BookingRefusalReason =
  | "invalid_details"
  | "date_unavailable"
  | "too_many_upcoming"
  | "fully_booked";

type BookingSuccess = {
  success: true;
  booking: Pick<Booking, "id" | "booking_date" | "cancellation_token">;
  estimatedTotal: number;
  billableHours: number;
};

type BookingFailure = {
  success: false;
  reason: BookingRefusalReason;
  error: string;
  details?: string;
};

export type BookResult = BookingSuccess | BookingFailure;

const reject = (
  reason: BookingRefusalReason,
  error: string,
  details?: string
): BookingFailure => ({ success: false, reason, error, details });

/** A bot filled the hidden field: look like success, store and send nothing. */
function pretendToBook(): BookingSuccess {
  return {
    success: true,
    booking: {
      id: randomUUID(),
      booking_date: "",
      cancellation_token: generateCancellationToken(),
    },
    estimatedTotal: 0,
    billableHours: 0,
  };
}

function isFilled(value: unknown): boolean {
  return typeof value === "string" && value.trim() !== "";
}

async function insertWithFreshToken(
  insert: Omit<BookingInsert, "cancellation_token">
): Promise<Booking> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await insertBooking({
        ...insert,
        cancellation_token: generateCancellationToken(),
      });
    } catch (error) {
      const tokenClash =
        error instanceof StoreError &&
        error.code === "23505" &&
        error.details?.includes("cancellation_token");
      if (!tokenClash || attempt >= TOKEN_ATTEMPTS) throw error;
    }
  }
}

function describeRejection(error: unknown): BookingFailure | null {
  if (!(error instanceof StoreError)) return null;
  if (error.code === "CF001" || error.code === "CF002") {
    return reject(
      "fully_booked",
      "This date is fully booked. Please select another date."
    );
  }
  return null;
}

export async function book(submission: BookingSubmission): Promise<BookResult> {
  if (isFilled((submission as { website?: unknown }).website)) {
    return pretendToBook();
  }

  const parsed = bookingSubmissionSchema.safeParse(submission);
  if (!parsed.success) {
    return reject(
      "invalid_details",
      "Invalid booking details.",
      parsed.error.issues.map((issue) => issue.message).join("; ")
    );
  }

  const {
    selectedDate: bookingDate,
    website: _website,
    ...formData
  } = parsed.data;

  if (!isBookableDate(bookingDate)) {
    return reject(
      "date_unavailable",
      "That date isn't available. Please select another date."
    );
  }

  const upcoming = await countUpcomingBookings(formData.email, formData.phone);
  if (
    upcoming.byEmail >= MAX_UPCOMING_BOOKINGS_PER_CUSTOMER ||
    upcoming.byPhone >= MAX_UPCOMING_BOOKINGS_PER_CUSTOMER
  ) {
    return reject(
      "too_many_upcoming",
      `You already have ${MAX_UPCOMING_BOOKINGS_PER_CUSTOMER} upcoming bookings. Please text us to book more.`
    );
  }

  const pricing = calculateBookingPrice(formData);

  const bookingInsert: Omit<BookingInsert, "cancellation_token"> = {
    booking_date: bookingDate,
    status: "active",

    service_type: formData.serviceType,
    square_footage: formData.squareFootage,
    bedrooms: formData.bedrooms,
    bathrooms: formData.bathrooms,
    main_floor: sortMainFloor(formData.mainFloor),
    windows: formData.windows,
    pet_hair_level: formData.petHairLevel,
    frequency: getRecurringFrequency(formData) ?? CleaningFrequency.ONE_TIME,
    start_hour: formData.startHour,

    has_basement: formData.hasBasement,
    has_laundry_room: formData.hasLaundryRoom,
    staircases: formData.staircases,
    blinds_windows: formData.blindsWindows,
    bedsheet_changes: formData.bedsheetChanges,

    fridge: formData.fridge,
    custom_service_description: formData.customServiceDescription,
    custom_service_minutes: formData.customServiceMinutes,
    clean_oven: formData.cleanOven,

    furniture_cleaning: formData.furnitureCleaning,

    customer_name: formData.name,
    customer_email: formData.email,
    customer_phone: formData.phone,
    customer_address: formData.address,
    city: formData.city,
    parking_instructions: formData.parking || null,
    access_details: formData.accessDetails || null,
    additional_notes: buildBookingNotes(formData),

    estimated_subtotal_cents: pricing.subtotalCents,
    travel_fee_cents: pricing.travelFeeCents,
    gst_cents: pricing.gstCents,
    estimated_total_cents: pricing.totalCents,
    billable_hours: pricing.billableHours,
  };

  let booking: Booking;
  try {
    booking = await insertWithFreshToken(bookingInsert);
  } catch (error) {
    const rejection = describeRejection(error);
    if (rejection) return rejection;
    throw error;
  }

  try {
    await sendBookingConfirmation(booking);
    await markConfirmationSent(booking.id);
  } catch (error) {
    console.error(
      "[Booking Lifecycle] Confirmation email not sent for booking:",
      booking.id,
      error
    );
  }

  try {
    await sendAdminBookingNotification(booking);
    await markAdminNotified(booking.id);
  } catch (error) {
    console.error(
      "[Booking Lifecycle] Admin notification not sent for booking:",
      booking.id,
      error
    );
  }

  return {
    success: true,
    booking: {
      id: booking.id,
      booking_date: booking.booking_date,
      cancellation_token: booking.cancellation_token,
    },
    estimatedTotal: pricing.subtotal,
    billableHours: pricing.billableHours,
  };
}

export type CancelRefusalReason =
  | "not_found"
  | "already_cancelled"
  | "completed"
  | "too_late"
  | "no_longer_active";

export type CancelResult =
  | { status: "cancelled"; late: boolean }
  | { status: "refused"; reason: CancelRefusalReason };

type CancelCheck =
  | { late: boolean }
  | { refusal: Exclude<CancelRefusalReason, "no_longer_active"> };

function checkCancel(
  booking: Booking | null,
  by: "customer" | "admin"
): CancelCheck {
  if (by === "customer") {
    const cancelability = getCancelability(booking);
    return cancelability.kind === "ok"
      ? { late: cancelability.late }
      : { refusal: cancelability.kind };
  }
  if (!booking) return { refusal: "not_found" };
  if (booking.status === "cancelled") return { refusal: "already_cancelled" };
  if (booking.status === "completed") return { refusal: "completed" };
  return { late: false };
}

/**
 * A customer passes their Cancellation link token and the cancelability rules
 * apply. An admin passes a Booking id and may cancel at any time.
 */
export async function cancel(
  target: string,
  { by }: { by: "customer" | "admin" }
): Promise<CancelResult> {
  const booking =
    by === "customer"
      ? await getBookingByToken(target)
      : await getBookingById(target);

  const check = checkCancel(booking, by);
  if ("refusal" in check || !booking) {
    return {
      status: "refused",
      reason: "refusal" in check ? check.refusal : "not_found",
    };
  }

  const cancelled = await cancelBooking(booking.id, { late: check.late });
  if (!cancelled) return { status: "refused", reason: "no_longer_active" };
  console.log("[Booking Lifecycle] Booking cancelled:", booking.id);

  const emails = await Promise.allSettled([
    sendCancellationEmail(cancelled),
    sendAdminCancellationNotification(cancelled),
  ]);
  for (const email of emails) {
    if (email.status === "rejected") {
      console.error("[Booking Lifecycle] Email failed:", email.reason);
    }
  }
  return { status: "cancelled", late: check.late };
}

export type CompleteResult =
  | { status: "completed" }
  | {
      status: "refused";
      reason:
        | "not_found"
        | "already_cancelled"
        | "already_completed"
        | "too_early"
        | "no_longer_active";
    };

export async function complete(id: string): Promise<CompleteResult> {
  const booking = await getBookingById(id);
  if (!booking) return { status: "refused", reason: "not_found" };
  if (booking.status === "cancelled") {
    return { status: "refused", reason: "already_cancelled" };
  }
  if (booking.status === "completed") {
    return { status: "refused", reason: "already_completed" };
  }
  if (businessDate() < booking.booking_date) {
    return { status: "refused", reason: "too_early" };
  }

  const completed = await completeBooking(id);
  if (!completed) return { status: "refused", reason: "no_longer_active" };
  return { status: "completed" };
}

export type ReminderResult = "none" | "skipped" | "sent" | "failed";

export async function remindTomorrow(): Promise<ReminderResult> {
  const booking = await getTomorrowBooking();
  if (!booking) return "none";

  // Another run may have taken it since we looked it up.
  if (!(await claimReminder(booking.id))) return "skipped";

  try {
    await sendReminderEmail(booking);
    return "sent";
  } catch (error) {
    console.error(
      `[Booking Lifecycle] Reminder failed for booking ${booking.id}:`,
      error
    );
    await releaseReminder(booking.id).catch((releaseError) =>
      console.error(
        `[Booking Lifecycle] Could not release reminder for booking ${booking.id}:`,
        releaseError
      )
    );
    return "failed";
  }
}

export type AddBusyDayResult =
  | { status: "added" }
  | { status: "refused"; reason: "active_bookings" | "already_busy" };

export async function addBusyDay(
  date: string,
  note: string | null
): Promise<AddBusyDayResult> {
  try {
    await createManualDayBlock(date, note);
    return { status: "added" };
  } catch (error) {
    const code = (error as { code?: string } | null)?.code;
    if (code === "ACTIVE_BOOKINGS_EXIST") {
      return { status: "refused", reason: "active_bookings" };
    }
    if (code === "23505") {
      return { status: "refused", reason: "already_busy" };
    }
    throw error;
  }
}

export async function removeBusyDay(id: string): Promise<void> {
  await deleteManualDayBlock(id);
}
