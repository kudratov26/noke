import { expect, test } from "@playwright/test";

test("renders the home catalog", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /find your next/i })).toBeVisible();
  await expect(page.getByText("Powered by Audius").first()).toBeVisible();
});
