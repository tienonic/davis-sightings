export type Tier = "anon" | "free" | "premium";

export interface TierContext {
  isAuthenticated: boolean;
  isPremium: boolean;
}

export function resolveTier(ctx: TierContext): Tier {
  if (!ctx.isAuthenticated) return "anon";
  if (ctx.isPremium) return "premium";
  return "free";
}

export interface SightingRow {
  id: string;
  campus_id: string;
  user_id: string;
  title: string;
  description: string | null;
  lat: number;
  lng: number;
  approx_area: string | null;
  reported_at: string;
}

export function projectSighting(row: SightingRow, tier: Tier) {
  if (tier === "anon") {
    return { id: row.id, lat: row.lat, lng: row.lng, campus_id: row.campus_id };
  }

  const base = {
    id: row.id,
    campus_id: row.campus_id,
    title: row.title,
    description: row.description,
    approx_area: row.approx_area,
    reported_at: row.reported_at,
  };

  if (tier === "free") {
    return base;
  }

  // premium — includes exact coordinates and user_id
  return { ...base, lat: row.lat, lng: row.lng, user_id: row.user_id };
}
