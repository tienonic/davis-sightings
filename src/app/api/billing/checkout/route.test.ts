import { describe, it, expect, beforeAll, afterAll, afterEach, vi } from "vitest";
import { http, HttpResponse } from "msw";
import { server } from "@/test/mocks/server";

const SUPABASE_URL = "http://127.0.0.1:54321";

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

// Mock Stripe at module level
vi.mock("@/lib/stripe/client", () => ({
  stripe: {
    customers: {
      create: vi.fn().mockResolvedValue({ id: "cus_test123" }),
    },
    checkout: {
      sessions: {
        create: vi.fn().mockResolvedValue({
          id: "cs_test123",
          url: "https://checkout.stripe.com/pay/cs_test123",
        }),
      },
    },
  },
}));

describe("POST /api/billing/checkout", () => {
  it("returns 401 for anonymous requests", async () => {
    const { POST } = await import("./route");
    const request = new Request("http://localhost:3000/api/billing/checkout", {
      method: "POST",
    });
    const response = await POST(request);
    expect(response.status).toBe(401);
  });

  it("returns checkout URL for authenticated user", async () => {
    server.use(
      http.get(`${SUPABASE_URL}/auth/v1/user`, () => {
        return HttpResponse.json({
          id: "u1",
          email: "test@ucdavis.edu",
          app_metadata: {},
          user_metadata: {},
        });
      }),
      // Mock subscription check — no existing subscription
      http.get(`${SUPABASE_URL}/rest/v1/subscriptions`, () => {
        return HttpResponse.json([]);
      }),
    );

    const { POST } = await import("./route");
    const request = new Request("http://localhost:3000/api/billing/checkout", {
      method: "POST",
      headers: { Authorization: "Bearer test-token" },
    });
    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.url).toContain("checkout.stripe.com");
  });
});
