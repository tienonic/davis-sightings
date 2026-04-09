import { z } from "zod";

export const sightingSchema = z.object({
  campus_id: z.string().uuid(),
  title: z.string().min(3).max(200),
  description: z.string().max(2000).optional(),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  approx_area: z.string().max(100).optional(),
});

export type SightingInput = z.infer<typeof sightingSchema>;

export const MAX_IMAGES = 3;
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB
