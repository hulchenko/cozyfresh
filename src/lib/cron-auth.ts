import type { NextRequest } from "next/server";
import { safeEqual } from "@/lib/safe-equal";

/** The scheduler sends `Authorization: Bearer <CRON_SECRET>`. With no secret configured, nothing is authorised. */
export function isCronAuthorized(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  return safeEqual(
    request.headers.get("authorization") ?? "",
    `Bearer ${secret}`
  );
}
