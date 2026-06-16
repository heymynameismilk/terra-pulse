import { expect, test } from "@playwright/test";

test("dashboard mounts the globe without crashing", async ({ page }) => {
  await page.goto("/");

  // App shell is present.
  await expect(page.getByRole("heading", { name: "Terra Pulse" })).toBeVisible();

  // deck.gl / maplibre canvas mounts (this is what regressed when `ready` got stuck).
  await expect(page.locator("canvas").first()).toBeVisible({ timeout: 30_000 });

  // The error boundary fallback must NOT be shown (catches the getProjection crash).
  await expect(page.getByText("Не удалось отрисовать карту.")).toHaveCount(0);
  await expect(page.getByText("Не удалось загрузить данные.")).toHaveCount(0);
});
