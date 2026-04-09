import { describe, it, expect, beforeAll, afterAll, afterEach, vi } from "vitest";
import { server } from "@/test/mocks/server";
import { http, HttpResponse } from "msw";

const SUPABASE_URL = "http://127.0.0.1:54321";

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe("GET /auth/callback", () => {
  it("redirects to home after successful code exchange", async () => {
    // Mock Supabase token exchange
    server.use(
      http.post(`${SUPABASE_URL}/auth/v1/token`, () => {
        return HttpResponse.json({
          access_token: "test-access-token",
          token_type: "bearer",
          expires_in: 3600,
          refresh_token: "test-refresh-token",
          user: { id: "u1", email: "test@ucdavis.edu" },
        });
      }),
    );

    const { GET } = await import("./route");
    const request = new Request(
      "http://localhost:3000/auth/callback?code=test-code",
    );
    const response = await GET(request);

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toContain("/");
  });

  it("redirects to login with error when no code present", async () => {
    const { GET } = await import("./route");
    const request = new Request("http://localhost:3000/auth/callback");
    const response = await GET(request);

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toContain("/login");
  });
});
