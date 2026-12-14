import { expect, test } from "@playwright/test";

test("searches the catalog and opens a track", async ({ page }) => {
  await page.goto("/search?q=lofi");

  await expect(page.getByText(/results for/i)).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole("heading", { name: /dig through/i })).toBeVisible();

  await page.locator('a[href^="/track/"]').first().click();
  await expect(page).toHaveURL(/\/track\//);
  await expect(page.getByRole("button", { name: "Add to queue" })).toBeVisible({
    timeout: 15_000,
  });
});

test("renders an artist page", async ({ page }) => {
  await page.goto("/artist/EOpmr");

  await expect(page.getByText("Artist", { exact: true })).toBeVisible({
    timeout: 15_000,
  });
  await expect(page.locator("h1")).toBeVisible();
});
