import { expect, test } from "@playwright/test";

test("imports a pasted track list into a local playlist", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto("/import");

  await page.getByLabel(/track list to import/i).fill("RIXX - Baila");
  await page.getByRole("button", { name: /match 1 tracks|match/i }).click();

  await expect(page.getByText(/1 matched · 0 unmatched/)).toBeVisible({
    timeout: 20_000,
  });
  await page.getByLabel(/playlist name/i).fill("Imported test mix");
  const createButton = page.getByText("Create playlist (1)");
  await createButton.scrollIntoViewIfNeeded();
  await createButton.click();

  await page.waitForURL(/\/playlist\/local-/);
  await expect(page.getByText("Baila - Rixx", { exact: true }).first()).toBeVisible({
    timeout: 10_000,
  });
});

test("reads YouTube metadata (title, channel, thumbnail) without audio access", async ({
  page,
  request,
}) => {
  const response = await request.get(
    "/api/import/link?url=" +
      encodeURIComponent("https://www.youtube.com/watch?v=dQw4w9WgXcQ"),
  );
  expect(response.status()).toBe(200);
  const data = await response.json();
  expect(data.source).toBe("youtube");
  expect(data.title).toContain("Never Gonna Give You Up");
  expect(data.author).toBe("Rick Astley");
  expect(data.thumbnail).toContain("ytimg.com");

  await page.goto("/import");
  await page.getByLabel(/youtube link/i).fill("https://youtu.be/dQw4w9WgXcQ");
  await page.getByRole("button", { name: "Read link" }).click();
  await expect(page.getByText(/metadata only — audio stays on YouTube/i)).toBeVisible({
    timeout: 15_000,
  });
  await expect(page.getByLabel(/track list to import/i)).toHaveValue(/Rick Astley/);
});

test("reads a public playlist link title without audio access", async ({
  page,
  request,
}) => {
  const response = await request.get(
    "/api/import/link?url=" +
      encodeURIComponent("https://open.spotify.com/playlist/37i9dQZF1DWZeKCadgJjYc"),
  );
  // Spotify's public oEmbed may be unavailable in some environments; a clean
  // 422 is acceptable, but a 200 must carry metadata only.
  expect([200, 422, 502]).toContain(response.status());
  if (response.status() === 200) {
    const data = await response.json();
    expect(data.source).toBe("spotify");
    expect(typeof data.title).toBe("string");
  }

  await page.goto("/import");
  await expect(page.getByText(/metadata only/i).first()).toBeVisible();
});
