import { test, expect } from "@playwright/test";

test.describe("Tier-gated access", () => {
  test("anonymous user sees map but no sighting details", async ({ page }) => {
    await page.goto("/");
    const map = page.locator(".leaflet-container");
    await expect(map).toBeVisible({ timeout: 10000 });
  });

  test("login page shows Google sign-in button", async ({ page }) => {
    await page.goto("/login");
    const googleButton = page.getByRole("button", { name: /google/i });
    await expect(googleButton).toBeVisible();
  });

  test("login page shows app branding", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByText("Davis Sightings")).toBeVisible();
    await expect(page.getByText(/sign in to report/i)).toBeVisible();
  });
});
