/** Where booking and contact emails come from and where the business is notified. */
export const FROM_EMAIL =
  process.env.EMAIL_FROM ?? "CozyFresh <noreply@cozyfresh.ca>";
export const ADMIN_EMAIL =
  process.env.ADMIN_EMAIL ?? "madebycozyfresh@gmail.com";
