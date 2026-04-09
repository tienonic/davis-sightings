import { describe, it, expect } from "vitest";
import { sightingSchema } from "./sighting";

describe("sightingSchema", () => {
  it("accepts valid sighting data", () => {
    const result = sightingSchema.safeParse({
      campus_id: "550e8400-e29b-41d4-a716-446655440000",
      title: "Strange lights over the Quad",
      description: "Three bright orbs in triangle formation",
      lat: 38.5382,
      lng: -121.7617,
      approx_area: "The Quad",
    });
    expect(result.success).toBe(true);
  });

  it("rejects title shorter than 3 chars", () => {
    const result = sightingSchema.safeParse({
      campus_id: "550e8400-e29b-41d4-a716-446655440000",
      title: "Hi",
      lat: 38.5382,
      lng: -121.7617,
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid coordinates", () => {
    const result = sightingSchema.safeParse({
      campus_id: "550e8400-e29b-41d4-a716-446655440000",
      title: "Valid title",
      lat: 200,
      lng: -121.7617,
    });
    expect(result.success).toBe(false);
  });
});
