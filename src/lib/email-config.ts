/** Where booking and contact emails come from and where the business is notified. */
export const FROM_EMAIL =
  process.env.EMAIL_FROM ?? "CozyFresh <noreply@cozyfresh.ca>";

/**
 * Important: Gmail groups messages with the same sender and subject into one thread and
 * collapses repeated blocks behind "...". A unique reference ID keeps each email
 * its own thread, so it always shows in full.
 */
export const uniqueEmailHeaders = () => ({
  "X-Entity-Ref-ID": crypto.randomUUID(),
});

export const ADMIN_EMAIL =
  process.env.ADMIN_EMAIL ?? "madebycozyfresh@gmail.com";
