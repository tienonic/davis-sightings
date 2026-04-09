"use client";

import { Marker, Popup } from "react-leaflet";
import L from "leaflet";

const pinIcon = new L.Icon({
  iconUrl: "/marker-icon.png",
  iconRetinaUrl: "/marker-icon-2x.png",
  shadowUrl: "/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

interface SightingPinProps {
  id: string;
  lat: number;
  lng: number;
  title?: string;
  onClick?: (id: string) => void;
}

export function SightingPin({ id, lat, lng, title, onClick }: SightingPinProps) {
  return (
    <Marker
      position={[lat, lng]}
      icon={pinIcon}
      eventHandlers={{
        click: () => onClick?.(id),
      }}
    >
      {title && <Popup>{title}</Popup>}
    </Marker>
  );
}
