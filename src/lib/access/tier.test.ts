import { describe, it, expect } from "vitest";
import { resolveTier, projectSighting, SightingRow } from "./tier";

const mockRow: SightingRow = {
  id: "s1",
  campus_id: "c1",
  user_id: "u1",
  title: "Green lights over the Quad",
  description: "Hovered for 30 seconds then vanished",
  lat: 38.5382,
  lng: -121.7617,
  approx_area: "The Quad",
  reported_at: "2026-04-09T02:30:00Z",
};

describe("resolveTier", () => {
  it("returns anon for unauthenticated user", () => {
    expect(resolveTier({ isAuthenticated: false, isPremium: false })).toBe("anon");
  });

  it("returns free for authenticated non-premium user", () => {
    expect(resolveTier({ isAuthenticated: true, isPremium: false })).toBe("free");
  });

  it("returns premium for authenticated premium user", () => {
    expect(resolveTier({ isAuthenticated: true, isPremium: true })).toBe("premium");
  });
});

describe("projectSighting", () => {
  it("anon tier: returns only id, lat, lng, campus_id", () => {
    const result = projectSighting(mockRow, "anon");
    expect(result).toEqual({
      id: "s1",
      lat: 38.5382,
      lng: -121.7617,
      campus_id: "c1",
    });
    expect(result).not.toHaveProperty("title");
    expect(result).not.toHaveProperty("description");
  });

  it("free tier: returns title, description, area but NOT lat/lng/user_id", () => {
    const result = projectSighting(mockRow, "free");
    expect(result).toHaveProperty("title", "Green lights over the Quad");
    expect(result).toHaveProperty("description");
    expect(result).toHaveProperty("approx_area", "The Quad");
    expect(result).not.toHaveProperty("lat");
    expect(result).not.toHaveProperty("lng");
    expect(result).not.toHaveProperty("user_id");
  });

  it("premium tier: returns everything including lat, lng, user_id", () => {
    const result = projectSighting(mockRow, "premium");
    expect(result).toHaveProperty("title");
    expect(result).toHaveProperty("lat", 38.5382);
    expect(result).toHaveProperty("lng", -121.7617);
    expect(result).toHaveProperty("user_id", "u1");
  });
});
