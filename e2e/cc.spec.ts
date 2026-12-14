import { expect, test } from "@playwright/test";

test("browses Creative Commons music and searches it", async ({ page }) => {
  await page.goto("/cc");
  await expect(page.getByRole("heading", { name: /free to share/i })).toBeVisible();

  await page.getByLabel(/search creative commons/i).fill("lofi");
  await expect(page.locator("article").first()).toBeVisible({ timeout: 20_000 });

  const playButton = page.locator('button[aria-label^="Play "]').first();
  await expect(playButton).toBeVisible({ timeout: 10_000 });
});

test("streams a Creative Commons track end to end", async ({ request }) => {
  const search = await request.get("/api/catalog/cc?q=lofi&limit=3");
  expect(search.status()).toBe(200);
  const data = await search.json();
  expect(data.tracks.length).toBeGreaterThan(0);

  const track = data.tracks[0];
  expect(track.id.startsWith("cc-")).toBe(true);
  expect(track.license).toBeTruthy();

  const stream = await request.get(`/api/cc-stream/${track.id.slice(3)}`, {
    headers: { Range: "bytes=0-1023" },
  });
  expect([200, 206]).toContain(stream.status());
  const body = await stream.body();
  expect(body.length).toBeGreaterThan(0);
});
