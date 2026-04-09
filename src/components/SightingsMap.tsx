"use client";

import { MapContainer, TileLayer } from "react-leaflet";
import { SightingPin } from "./SightingPin";
import { HeatmapLayer } from "./HeatmapLayer";
import "leaflet/dist/leaflet.css";

const UC_DAVIS_CENTER: [number, number] = [38.5382, -121.7617];
const DEFAULT_ZOOM = 15;

export interface MapSighting {
  id: string;
  lat: number;
  lng: number;
  title?: string;
}

interface SightingsMapProps {
  sightings: MapSighting[];
  showHeatmap?: boolean;
  onPinClick?: (id: string) => void;
}

export function SightingsMap({ sightings, showHeatmap = true, onPinClick }: SightingsMapProps) {
  return (
    <MapContainer
      center={UC_DAVIS_CENTER}
      zoom={DEFAULT_ZOOM}
      style={{ height: "100vh", width: "100%" }}
      data-testid="sightings-map"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {showHeatmap && <HeatmapLayer points={sightings} />}
      {sightings.map((s) => (
        <SightingPin
          key={s.id}
          id={s.id}
          lat={s.lat}
          lng={s.lng}
          title={s.title}
          onClick={onPinClick}
        />
      ))}
    </MapContainer>
  );
}
