import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import { http, HttpResponse } from "msw";
import { server } from "@/test/mocks/server";

const SUPABASE_URL = "http://127.0.0.1:54321";

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe("POST /api/sightings/[id]/report", () => {
  it("returns 401 for anonymous requests", async () => {
    const { POST } = await import("./route");
    const request = new Request("http://localhost:3000/api/sightings/s1/report", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason: "Fake sighting" }),
    });
    const response = await POST(request, { params: Promise.resolve({ id: "s1" }) });
    expect(response.status).toBe(401);
  });

  it("returns 201 for authenticated report", async () => {
    server.use(
      http.get(`${SUPABASE_URL}/auth/v1/user`, () => {
        return HttpResponse.json({
          id: "u1",
          email: "test@ucdavis.edu",
          app_metadata: {},
          user_metadata: {},
        });
      }),
      http.post(`${SUPABASE_URL}/rest/v1/sighting_reports`, () => {
        return HttpResponse.json([{ id: "r1" }], { status: 201 });
      }),
    );

    const { POST } = await import("./route");
    const request = new Request("http://localhost:3000/api/sightings/s1/report", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer test-token",
      },
      body: JSON.stringify({ reason: "Clearly fake" }),
    });
    const response = await POST(request, { params: Promise.resolve({ id: "s1" }) });
    expect(response.status).toBe(201);
  });
});
