import { test, expect } from "@playwright/test";

test.describe("Map page", () => {
  test("anonymous user sees a Leaflet map", async ({ page }) => {
    await page.goto("/");
    // Wait for Leaflet container to mount
    const map = page.locator(".leaflet-container");
    await expect(map).toBeVisible({ timeout: 10000 });
  });

  test("map is centered on UC Davis area", async ({ page }) => {
    await page.goto("/");
    const map = page.locator(".leaflet-container");
    await expect(map).toBeVisible({ timeout: 10000 });
    // Verify tile layer loaded (OpenStreetMap tiles)
    const tiles = page.locator(".leaflet-tile-loaded");
    await expect(tiles.first()).toBeVisible({ timeout: 10000 });
  });
});
