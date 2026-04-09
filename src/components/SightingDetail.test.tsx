import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { SightingDetail } from "./SightingDetail";

const baseSighting = {
  id: "s1",
  campus_id: "c1",
  title: "Hovering disc near Shields Library",
  description: "Silent, metallic, about 20ft across",
  approx_area: "Shields Library",
  reported_at: "2026-04-08T23:00:00Z",
};

const premiumFields = {
  lat: 38.5395,
  lng: -121.749,
  user_id: "u1",
  images: ["/storage/sighting-images/s1/0.jpg"],
};

describe("SightingDetail", () => {
  it("free tier: shows title, description, area — no photos or coords", () => {
    render(<SightingDetail sighting={baseSighting} tier="free" />);

    expect(screen.getByText("Hovering disc near Shields Library")).toBeInTheDocument();
    expect(screen.getByText(/Silent, metallic/)).toBeInTheDocument();
    expect(screen.getByText(/Area: Shields Library/)).toBeInTheDocument();
    expect(screen.queryByTestId("exact-coords")).not.toBeInTheDocument();
    expect(screen.queryByTestId("sighting-images")).not.toBeInTheDocument();
  });

  it("free tier: shows PremiumGate upgrade prompt", () => {
    render(<SightingDetail sighting={baseSighting} tier="free" />);
    expect(screen.getByText(/unlock premium/i)).toBeInTheDocument();
  });

  it("premium tier: shows photos and exact coordinates", () => {
    render(
      <SightingDetail
        sighting={{ ...baseSighting, ...premiumFields }}
        tier="premium"
      />,
    );

    expect(screen.getByTestId("exact-coords")).toBeInTheDocument();
    expect(screen.getByTestId("sighting-images")).toBeInTheDocument();
    expect(screen.queryByText(/unlock premium/i)).not.toBeInTheDocument();
  });
});
