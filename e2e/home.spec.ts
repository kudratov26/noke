import { expect, test } from "@playwright/test";

test("renders the Noke landing page", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /full songs/i })).toBeVisible();
  await expect(page.getByText("Powered by Audius")).toBeVisible();
});
