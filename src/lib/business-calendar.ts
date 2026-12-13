import { COMPANY_TIMEZONE } from "@/lib/constants";

/** Local calendar date as YYYY-MM-DD (never shifts across timezones). */
export function toDateString(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** The business-timezone calendar date (YYYY-MM-DD) of an instant; today by default. */
export function businessDate(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: COMPANY_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function addDays(date: string, days: number): string {
  const utc = new Date(`${date}T00:00:00Z`);
  utc.setUTCDate(utc.getUTCDate() + days);
  return utc.toISOString().slice(0, 10);
}

/** Tomorrow stays bookable until this hour (24h clock) in the business timezone. */
const NOTICE_CUTOFF_HOUR = 17;

function businessHour(now: Date): number {
  const hour = new Intl.DateTimeFormat("en-CA", {
    timeZone: COMPANY_TIMEZONE,
    hour: "2-digit",
    hourCycle: "h23",
  }).format(now);
  return Number(hour);
}

/** `date` plus whole months, clamped to the end of a shorter month (Aug 31 + 3 months = Nov 30). */
function addMonths(date: string, months: number): string {
  const [year, month, day] = date.split("-").map(Number);
  const target = new Date(Date.UTC(year, month - 1 + months, 1));
  const lastDay = new Date(
    Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)
  ).getUTCDate();
  target.setUTCDate(Math.min(day, lastDay));
  return target.toISOString().slice(0, 10);
}

/**
 * Bookable days: tomorrow (until the 5pm notice cutoff) or later, up to three
 * months out, Monday to Saturday. Dates are YYYY-MM-DD in the business timezone.
 */
export function isBookableDate(date: string, now = new Date()) {
  if (!isCalendarDate(date)) return false;

  const today = businessDate(now);
  const earliest = addDays(
    today,
    businessHour(now) >= NOTICE_CUTOFF_HOUR ? 2 : 1
  );
  return date >= earliest && date <= addMonths(today, 3) && !isSunday(date);
}

/** The earliest bookable day that is not unavailable, or null when none is open. */
export function nextAvailableDate(
  unavailableDates: readonly string[],
  now = new Date()
): string | null {
  const today = businessDate(now);
  for (let offset = 1; offset <= 100; offset++) {
    const date = addDays(today, offset);
    if (isBookableDate(date, now) && !unavailableDates.includes(date))
      return date;
  }
  return null;
}

/** A YYYY-MM-DD string as a local midnight Date, the shape the calendar uses. */
export function fromDateString(date: string): Date {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(year, month - 1, day);
}

const DATE_STYLES = {
  dayShort: { weekday: "short", month: "short", day: "numeric" },
  full: { weekday: "short", month: "short", day: "numeric", year: "numeric" },
  short: { month: "short", day: "numeric" },
  long: { weekday: "long", year: "numeric", month: "long", day: "numeric" },
} satisfies Record<string, Intl.DateTimeFormatOptions>;

export type DateStyle = keyof typeof DATE_STYLES;

/** A YYYY-MM-DD string in one of the named styles, independent of timezone. */
export function formatDate(date: string, style: DateStyle): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    ...DATE_STYLES[style],
    timeZone: "UTC",
  });
}

export function isCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

export function isSunday(date: string): boolean {
  return new Date(`${date}T00:00:00Z`).getUTCDay() === 0;
}

/** Offset of the business timezone from UTC at an instant, in minutes. */
function businessOffsetMinutes(at: Date): number {
  const label =
    new Intl.DateTimeFormat("en-US", {
      timeZone: COMPANY_TIMEZONE,
      timeZoneName: "longOffset",
    })
      .formatToParts(at)
      .find((part) => part.type === "timeZoneName")?.value ?? "GMT";
  const match = label.match(/GMT([+-])(\d{2}):(\d{2})/);
  if (!match) return 0;
  const minutes = Number(match[2]) * 60 + Number(match[3]);
  return match[1] === "-" ? -minutes : minutes;
}

/** The instant a YYYY-MM-DD day starts (00:00) in the business timezone. */
export function businessDayStart(date: string): Date {
  const utcMidnight = new Date(`${date}T00:00:00Z`);
  const first = new Date(
    utcMidnight.getTime() - businessOffsetMinutes(utcMidnight) * 60_000
  );
  return new Date(
    utcMidnight.getTime() - businessOffsetMinutes(first) * 60_000
  );
}

/** The window a customer can book in: tomorrow through three months out. */
export function getBookableRange(now = new Date()) {
  const from = new Date(now);
  from.setDate(from.getDate() + 1);
  from.setHours(0, 0, 0, 0);

  const to = new Date(now);
  to.setMonth(to.getMonth() + 3);

  return { from, to };
}
