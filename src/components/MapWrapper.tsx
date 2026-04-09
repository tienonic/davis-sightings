"use client";

import { useEffect, useState } from "react";
import type { MapSighting } from "./SightingsMap";

export function MapWrapper({ initialSightings }: { initialSightings: MapSighting[] }) {
  const [MapComponent, setMapComponent] = useState<React.ComponentType<{ sightings: MapSighting[] }> | null>(null);

  useEffect(() => {
    import("./SightingsMap").then((m) => setMapComponent(() => m.SightingsMap));
  }, []);

  if (!MapComponent) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-gray-900 text-white">
        Loading map...
      </div>
    );
  }

  return <MapComponent sightings={initialSightings} />;
}
