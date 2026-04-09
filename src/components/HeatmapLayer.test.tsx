import { describe, it, expect, vi } from "vitest";
import { render } from "@testing-library/react";
import { HeatmapLayer } from "./HeatmapLayer";
import { MapContainer } from "react-leaflet";

// Mock leaflet.heat since it's a canvas plugin
vi.mock("leaflet.heat", () => ({
  default: {},
}));

function renderInMap(ui: React.ReactElement) {
  return render(
    <MapContainer center={[38.5382, -121.7617]} zoom={15} style={{ height: 400, width: 400 }}>
      {ui}
    </MapContainer>,
  );
}

describe("HeatmapLayer", () => {
  it("renders without crashing with coordinate data", () => {
    const points = [
      { lat: 38.5382, lng: -121.7617 },
      { lat: 38.5395, lng: -121.749 },
    ];
    const { container } = renderInMap(<HeatmapLayer points={points} />);
    expect(container.querySelector(".leaflet-container")).toBeTruthy();
  });

  it("handles empty array without crash", () => {
    const { container } = renderInMap(<HeatmapLayer points={[]} />);
    expect(container.querySelector(".leaflet-container")).toBeTruthy();
  });
});
