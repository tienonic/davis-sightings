import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { createServiceClient } from "@/lib/supabase/server";
import { resolveTier, projectSighting, SightingRow } from "@/lib/access/tier";
import { sightingSchema } from "@/lib/validators/sighting";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const campusSlug = url.searchParams.get("campus");

  if (!campusSlug) {
    return NextResponse.json(
      { error: "campus query parameter is required" },
      { status: 400 },
    );
  }

  const supabase = createServiceClient();

  // Resolve campus ID from slug
  const { data: campuses, error: campusError } = await supabase
    .from("campuses")
    .select("id")
    .eq("slug", campusSlug);

  if (campusError || !campuses?.length) {
    return NextResponse.json({ error: "Campus not found" }, { status: 404 });
  }

  const campusId = campuses[0].id;

  // Fetch sightings for this campus
  const { data: sightings, error } = await supabase
    .from("sightings")
    .select("id, campus_id, user_id, title, description, lat, lng, approx_area, reported_at")
    .eq("campus_id", campusId)
    .eq("is_deleted", false)
    .order("reported_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // For now, determine tier from auth header
  // In production this will use Supabase SSR cookies
  const authHeader = request.headers.get("authorization");
  const isAuthenticated = !!authHeader;

  // Premium check would query subscriptions — for anon/free this is enough
  const tier = resolveTier({ isAuthenticated, isPremium: false });

  const projected = (sightings as SightingRow[]).map((row) =>
    projectSighting(row, tier),
  );

  return NextResponse.json({ data: projected, tier });
}

export async function POST(request: Request) {
  // Auth check
  const authHeader = request.headers.get("authorization");
  if (!authHeader) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const token = authHeader.replace("Bearer ", "");
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { global: { headers: { Authorization: `Bearer ${token}` } } },
  );

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: "Invalid token" }, { status: 401 });
  }

  // Parse and validate body
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = sightingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 422 },
    );
  }

  // Insert using service role to bypass RLS for server-side insert
  const serviceClient = createServiceClient();
  const { data: sighting, error } = await serviceClient
    .from("sightings")
    .insert({
      ...parsed.data,
      user_id: user.id,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data: sighting }, { status: 201 });
}
