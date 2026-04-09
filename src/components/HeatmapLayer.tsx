"use client";

import { useEffect } from "react";
import { useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet.heat";

interface HeatmapPoint {
  lat: number;
  lng: number;
  intensity?: number;
}

interface HeatmapLayerProps {
  points: HeatmapPoint[];
  radius?: number;
  blur?: number;
  maxZoom?: number;
}

export function HeatmapLayer({
  points,
  radius = 25,
  blur = 15,
  maxZoom = 17,
}: HeatmapLayerProps) {
  const map = useMap();

  useEffect(() => {
    if (!points.length) return;

    const heatData: [number, number, number][] = points.map((p) => [
      p.lat,
      p.lng,
      p.intensity ?? 1,
    ]);

    const heat = (L as unknown as { heat: (data: [number, number, number][], opts: object) => L.Layer }).heat
      ? (L as unknown as { heat: (data: [number, number, number][], opts: object) => L.Layer }).heat(heatData, { radius, blur, maxZoom })
      : null;

    if (heat) {
      heat.addTo(map);
      return () => {
        map.removeLayer(heat);
      };
    }
  }, [map, points, radius, blur, maxZoom]);

  return null;
}
