import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { SightingDetail } from "@/components/SightingDetail";
import { resolveTier } from "@/lib/access/tier";
import { createServiceClient } from "@/lib/supabase/server";

async function getUser() {
  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll() {},
      },
    },
  );
  const { data } = await supabase.auth.getUser();
  return data.user;
}

async function checkPremium(userId: string) {
  const supabase = createServiceClient();
  const { data } = await supabase
    .from("subscriptions")
    .select("status, current_period_end")
    .eq("user_id", userId)
    .single();

  if (!data) return false;
  return (
    data.status === "active" &&
    new Date(data.current_period_end) > new Date()
  );
}

export default async function SightingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = createServiceClient();

  const { data: sighting } = await supabase
    .from("sightings")
    .select("*")
    .eq("id", id)
    .eq("is_deleted", false)
    .single();

  if (!sighting) notFound();

  const user = await getUser();
  const isPremium = user ? await checkPremium(user.id) : false;
  const tier = resolveTier({
    isAuthenticated: !!user,
    isPremium,
  });

  // Fetch images for premium users
  let images: string[] = [];
  if (tier === "premium") {
    const { data: imageRows } = await supabase
      .from("sighting_images")
      .select("storage_path")
      .eq("sighting_id", id)
      .order("position");

    images = (imageRows ?? []).map((img) => img.storage_path);
  }

  const sightingData = {
    id: sighting.id,
    campus_id: sighting.campus_id,
    title: sighting.title,
    description: sighting.description,
    approx_area: sighting.approx_area,
    reported_at: sighting.reported_at,
    ...(tier === "premium" && {
      lat: sighting.lat,
      lng: sighting.lng,
      user_id: sighting.user_id,
      images,
    }),
  };

  return (
    <div className="min-h-screen bg-gray-900">
      <SightingDetail sighting={sightingData} tier={tier} />
    </div>
  );
}
