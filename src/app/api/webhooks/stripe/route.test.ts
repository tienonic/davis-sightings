import { describe, it, expect, beforeAll, afterAll, afterEach, vi } from "vitest";
import { http, HttpResponse } from "msw";
import { server } from "@/test/mocks/server";

const SUPABASE_URL = "http://127.0.0.1:54321";

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

// Mock Stripe's webhook signature verification
vi.mock("stripe", () => {
  const mockStripe = vi.fn().mockImplementation(() => ({
    webhooks: {
      constructEvent: vi.fn().mockImplementation((body, sig, secret) => {
        if (!sig) throw new Error("No signature");
        return JSON.parse(body);
      }),
    },
  }));
  return { default: mockStripe };
});

vi.mock("@/lib/stripe/client", () => ({
  stripe: {
    webhooks: {
      constructEvent: vi.fn().mockImplementation((body: string, sig: string | null) => {
        if (!sig) throw new Error("No signature");
        return JSON.parse(body);
      }),
    },
  },
}));

describe("POST /api/webhooks/stripe", () => {
  it("returns 400 when stripe signature is missing", async () => {
    const { POST } = await import("./route");
    const request = new Request("http://localhost:3000/api/webhooks/stripe", {
      method: "POST",
      body: "{}",
    });
    const response = await POST(request);
    expect(response.status).toBe(400);
  });

  it("handles checkout.session.completed — creates subscription", async () => {
    server.use(
      http.post(`${SUPABASE_URL}/rest/v1/subscriptions`, () => {
        return HttpResponse.json([{ id: "sub-row-1" }], { status: 201 });
      }),
    );

    const event = {
      type: "checkout.session.completed",
      data: {
        object: {
          id: "cs_test",
          customer: "cus_test",
          subscription: "sub_test",
          metadata: { supabase_user_id: "u1" },
        },
      },
    };

    const { POST } = await import("./route");
    const request = new Request("http://localhost:3000/api/webhooks/stripe", {
      method: "POST",
      headers: { "stripe-signature": "test_sig" },
      body: JSON.stringify(event),
    });
    const response = await POST(request);
    expect(response.status).toBe(200);
  });

  it("handles customer.subscription.deleted — cancels subscription", async () => {
    server.use(
      http.patch(`${SUPABASE_URL}/rest/v1/subscriptions`, () => {
        return HttpResponse.json([{ id: "sub-row-1" }]);
      }),
    );

    const event = {
      type: "customer.subscription.deleted",
      data: {
        object: {
          id: "sub_test",
          status: "canceled",
          current_period_end: Math.floor(Date.now() / 1000),
        },
      },
    };

    const { POST } = await import("./route");
    const request = new Request("http://localhost:3000/api/webhooks/stripe", {
      method: "POST",
      headers: { "stripe-signature": "test_sig" },
      body: JSON.stringify(event),
    });
    const response = await POST(request);
    expect(response.status).toBe(200);
  });
});
