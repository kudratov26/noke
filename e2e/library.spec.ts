import { expect, test } from "@playwright/test";

test("likes a track and keeps it in the library after reload", async ({ page }) => {
  await page.goto("/");
  const like = page.locator('button[aria-label^="Like "]').first();
  await expect(like).toBeVisible({ timeout: 15_000 });
  const label = await like.getAttribute("aria-label");
  const title = (label ?? "").replace(/^Like /, "");
  expect(title.length).toBeGreaterThan(0);

  await like.click();
  await page.goto("/library");
  await expect(page.getByText(title, { exact: true }).first()).toBeVisible({
    timeout: 10_000,
  });

  await page.reload();
  await expect(page.getByText(title, { exact: true }).first()).toBeVisible({
    timeout: 10_000,
  });
});

test("creates a local playlist and adds a track to it", async ({ page }) => {
  await page.goto("/library?tab=playlists");
  await page.getByRole("button", { name: "New playlist" }).first().click();
  await page.getByLabel("Name").fill("Test mix");
  await page.getByRole("button", { name: "Create playlist" }).click();
  await page.waitForURL(/\/playlist\/local-/);
  const playlistUrl = page.url();

  await page.goto("/track/bpP18AM");
  await page.getByRole("button", { name: "Add to playlist", exact: true }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: /Test mix/ })
    .click();
  await page.getByRole("button", { name: "Close dialog" }).click();

  await page.goto(playlistUrl);
  await expect(page.getByText("Baila - Rixx", { exact: true }).first()).toBeVisible({
    timeout: 10_000,
  });

  await page.getByRole("button", { name: /Remove Baila/ }).click();
  await expect(page.getByText("This playlist is empty")).toBeVisible();
});
