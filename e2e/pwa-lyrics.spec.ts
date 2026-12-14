import { expect, test } from "@playwright/test";

test("serves a web app manifest", async ({ request }) => {
  const response = await request.get("/manifest.webmanifest");
  expect(response.status()).toBe(200);
  const manifest = await response.json();
  expect(manifest.name).toContain("Noke");
  expect(manifest.display).toBe("standalone");
  expect(manifest.icons.length).toBeGreaterThanOrEqual(2);
});

test("serves icons and the service worker", async ({ request }) => {
  const icon = await request.get("/icons/icon-192.png");
  expect(icon.status()).toBe(200);
  expect(icon.headers()["content-type"]).toContain("image/png");

  const sw = await request.get("/sw.js");
  expect(sw.status()).toBe(200);
  expect(await sw.text()).toContain("noke-v1");
});

test("shows the lyrics tab in now playing", async ({ page }) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: /play baila/i })
    .first()
    .click();
  await page.waitForTimeout(1500);
  await page.getByRole("button", { name: "Expand player" }).click();
  await page.getByRole("tab", { name: /lyrics/i }).click();
  await expect(
    page.getByText(/loading lyrics|no lyrics found|find lyrics|instrumental/i).first(),
  ).toBeVisible({
    timeout: 15_000,
  });
});
