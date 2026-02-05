import { NextResponse } from "next/server";
import { fallbackReviews } from "@/lib/fallbackReviews";

export async function GET() {
  return NextResponse.json(fallbackReviews);
}
