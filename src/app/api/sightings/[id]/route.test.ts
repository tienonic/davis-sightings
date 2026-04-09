import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import { http, HttpResponse } from "msw";
import { server } from "@/test/mocks/server";

const SUPABASE_URL = "http://127.0.0.1:54321";

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe("DELETE /api/sightings/[id]", () => {
  it("returns 403 for non-admin user", async () => {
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

    const { DELETE } = await import("./route");
    const request = new Request("http://localhost:3000/api/sightings/s1", {
      method: "DELETE",
      headers: { Authorization: "Bearer test-token" },
    });
    const response = await DELETE(request, { params: Promise.resolve({ id: "s1" }) });
    expect(response.status).toBe(403);
  });

  it("returns 200 for admin user (soft-delete)", async () => {
    server.use(
      http.get(`${SUPABASE_URL}/auth/v1/user`, () => {
        return HttpResponse.json({
          id: "admin1",
          email: "admin@ucdavis.edu",
          app_metadata: { role: "admin" },
          user_metadata: {},
        });
      }),
      http.patch(`${SUPABASE_URL}/rest/v1/sightings`, () => {
        return HttpResponse.json([{ id: "s1", is_deleted: true }]);
      }),
    );

    const { DELETE } = await import("./route");
    const request = new Request("http://localhost:3000/api/sightings/s1", {
      method: "DELETE",
      headers: { Authorization: "Bearer test-token" },
    });
    const response = await DELETE(request, { params: Promise.resolve({ id: "s1" }) });
    expect(response.status).toBe(200);
  });
});
