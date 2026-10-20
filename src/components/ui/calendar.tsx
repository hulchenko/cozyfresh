"use client";

import { DayPicker } from "react-day-picker";
import "react-day-picker/style.css";

type CalendarProps = React.ComponentProps<typeof DayPicker> & {
  /** Classes for the wrapper; defaults to a centered, phone-width calendar. */
  wrapperClassName?: string;
};

/** Bookable window shared by the booking form and the admin calendar. */
export function getBookableRange(now = new Date()) {
  const from = new Date(now);
  from.setDate(from.getDate() + 1);
  from.setHours(0, 0, 0, 0);

  const to = new Date(now);
  to.setMonth(to.getMonth() + 3);

  return { from, to };
}

export function Calendar({
  wrapperClassName = "mx-auto max-w-sm",
  ...props
}: CalendarProps) {
  return (
    <div className={wrapperClassName}>
      <DayPicker {...props} />
    </div>
  );
}
