import { NextRequest, NextResponse } from "next/server";
import { getServerSupabaseClient } from "@/lib/supabase-client";

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization");
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { error } = await getServerSupabaseClient()
      .from("keepalive")
      .insert({} as never);

    if (error) {
      console.error("[Cron] Keepalive insert failed:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[Cron] Keepalive error:", error);
    return NextResponse.json(
      { error: "Failed to run keepalive" },
      { status: 500 }
    );
  }
}
