import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = createServiceClient();
    const { error } = await supabase.from("campuses").select("id").limit(1);

    if (error) {
      return NextResponse.json(
        { status: "error", db: "disconnected", message: error.message },
        { status: 503 },
      );
    }

    return NextResponse.json({ status: "ok", db: "connected" });
  } catch (e) {
    return NextResponse.json(
      { status: "error", db: "disconnected", message: String(e) },
      { status: 503 },
    );
  }
}
