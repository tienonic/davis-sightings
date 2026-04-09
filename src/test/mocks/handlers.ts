import { http, HttpResponse } from "msw";

const SUPABASE_URL = "http://127.0.0.1:54321";

export const handlers = [
  // Supabase REST API — campuses table (health check)
  http.get(`${SUPABASE_URL}/rest/v1/campuses`, () => {
    return HttpResponse.json([{ id: "1" }]);
  }),
];
