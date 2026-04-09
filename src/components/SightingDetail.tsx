"use client";

import { PremiumGate } from "./PremiumGate";
import type { Tier } from "@/lib/access/tier";

interface SightingData {
  id: string;
  campus_id: string;
  title: string;
  description?: string | null;
  approx_area?: string | null;
  reported_at: string;
  lat?: number;
  lng?: number;
  user_id?: string;
  images?: string[];
}

interface SightingDetailProps {
  sighting: SightingData;
  tier: Tier;
}

export function SightingDetail({ sighting, tier }: SightingDetailProps) {
  const isPremium = tier === "premium";
  const hasImages = isPremium && sighting.images && sighting.images.length > 0;
  const hasCoords = isPremium && sighting.lat != null && sighting.lng != null;

  return (
    <div className="mx-auto max-w-2xl p-6">
      <h1 className="mb-2 text-2xl font-bold text-white">{sighting.title}</h1>

      {sighting.approx_area && (
        <p className="mb-4 text-sm text-gray-400">Area: {sighting.approx_area}</p>
      )}

      <p className="mb-4 text-sm text-gray-500">
        Reported: {new Date(sighting.reported_at).toLocaleDateString()}
      </p>

      {sighting.description && (
        <p className="mb-6 text-gray-300">{sighting.description}</p>
      )}

      {hasCoords && (
        <div data-testid="exact-coords" className="mb-4 rounded bg-gray-800 p-3 text-sm text-gray-300">
          Exact location: {sighting.lat!.toFixed(6)}, {sighting.lng!.toFixed(6)}
        </div>
      )}

      {hasImages && (
        <div data-testid="sighting-images" className="mb-6 grid grid-cols-3 gap-2">
          {sighting.images!.map((src, i) => (
            <img
              key={i}
              src={src}
              alt={`Sighting photo ${i + 1}`}
              className="rounded-lg object-cover"
            />
          ))}
        </div>
      )}

      {!isPremium && <PremiumGate />}
    </div>
  );
}
