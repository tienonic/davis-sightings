import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import { http, HttpResponse } from "msw";
import { server } from "@/test/mocks/server";

const SUPABASE_URL = "http://127.0.0.1:54321";

const mockSightings = [
  {
    id: "s1",
    campus_id: "c1",
    user_id: "u1",
    title: "Hovering disc near Shields Library",
    description: "Silent, metallic, about 20ft across",
    lat: 38.5395,
    lng: -121.7490,
    approx_area: "Shields Library",
    reported_at: "2026-04-08T23:00:00Z",
  },
  {
    id: "s2",
    campus_id: "c1",
    user_id: "u2",
    title: "Strange lights at the Arboretum",
    description: null,
    lat: 38.5320,
    lng: -121.7580,
    approx_area: "Arboretum",
    reported_at: "2026-04-09T01:15:00Z",
  },
];

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe("GET /api/sightings", () => {
  it("returns only lat/lng/id/campus_id for anonymous requests", async () => {
    server.use(
      http.get(`${SUPABASE_URL}/rest/v1/sightings`, ({ request }) => {
        const url = new URL(request.url);
        if (url.searchParams.get("campus_id") === "eq.c1") {
          return HttpResponse.json(mockSightings);
        }
        return HttpResponse.json([]);
      }),
      http.get(`${SUPABASE_URL}/rest/v1/campuses`, ({ request }) => {
        const url = new URL(request.url);
        if (url.searchParams.get("slug") === "eq.ucdavis") {
          return HttpResponse.json([{ id: "c1" }]);
        }
        return HttpResponse.json([]);
      }),
    );

    const { GET } = await import("./route");
    const request = new Request("http://localhost:3000/api/sightings?campus=ucdavis");
    const response = await GET(request);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.data).toHaveLength(2);

    // Anon should only get pin data
    const sighting = body.data[0];
    expect(sighting).toHaveProperty("id");
    expect(sighting).toHaveProperty("lat");
    expect(sighting).toHaveProperty("lng");
    expect(sighting).toHaveProperty("campus_id");
    expect(sighting).not.toHaveProperty("title");
    expect(sighting).not.toHaveProperty("description");
    expect(sighting).not.toHaveProperty("user_id");
  });
});
