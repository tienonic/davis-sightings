import { MapWrapper } from "@/components/MapWrapper";
import type { MapSighting } from "@/components/SightingsMap";

async function getSightings(): Promise<MapSighting[]> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  try {
    const res = await fetch(`${baseUrl}/api/sightings?campus=ucdavis`, {
      cache: "no-store",
    });
    if (!res.ok) return [];
    const json = await res.json();
    return json.data ?? [];
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const sightings = await getSightings();

  return (
    <main className="h-screen w-full">
      <MapWrapper initialSightings={sightings} />
    </main>
  );
}
