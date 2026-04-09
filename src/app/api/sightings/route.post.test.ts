import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import { http, HttpResponse } from "msw";
import { server } from "@/test/mocks/server";

const SUPABASE_URL = "http://127.0.0.1:54321";

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

const validPayload = {
  campus_id: "550e8400-e29b-41d4-a716-446655440000",
  title: "Strange lights over the Quad",
  lat: 38.5382,
  lng: -121.7617,
  approx_area: "The Quad",
};

describe("POST /api/sightings", () => {
  it("returns 401 for anonymous requests", async () => {
    const { POST } = await import("./route");
    const request = new Request("http://localhost:3000/api/sightings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(validPayload),
    });
    const response = await POST(request);
    expect(response.status).toBe(401);
  });

  it("returns 201 for authenticated user with valid payload", async () => {
    server.use(
      http.get(`${SUPABASE_URL}/auth/v1/user`, () => {
        return HttpResponse.json({
          id: "u1",
          email: "test@ucdavis.edu",
          app_metadata: {},
          user_metadata: {},
        });
      }),
      http.post(`${SUPABASE_URL}/rest/v1/sightings`, () => {
        return HttpResponse.json([
          { id: "new-sighting-id", ...validPayload, user_id: "u1" },
        ], { status: 201 });
      }),
    );

    const { POST } = await import("./route");
    const request = new Request("http://localhost:3000/api/sightings", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer test-token",
      },
      body: JSON.stringify(validPayload),
    });
    const response = await POST(request);
    expect(response.status).toBe(201);
  });

  it("returns 422 for invalid payload", async () => {
    server.use(
      http.get(`${SUPABASE_URL}/auth/v1/user`, () => {
        return HttpResponse.json({
          id: "u1",
          email: "test@ucdavis.edu",
          app_metadata: {},
          user_metadata: {},
        });
      }),
    );

    const { POST } = await import("./route");
    const request = new Request("http://localhost:3000/api/sightings", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer test-token",
      },
      body: JSON.stringify({ title: "Hi" }), // Missing required fields
    });
    const response = await POST(request);
    expect(response.status).toBe(422);
  });
});
