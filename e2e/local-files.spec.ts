import { expect, test } from "@playwright/test";

function makeWavBuffer(): Buffer {
  // Minimal valid PCM WAV: 30 seconds of silence at 44.1kHz mono 16-bit.
  const sampleRate = 44100;
  const dataSize = sampleRate * 2 * 30;
  const buffer = Buffer.alloc(44 + dataSize);
  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write("WAVE", 8);
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write("data", 36);
  buffer.writeUInt32LE(dataSize, 40);
  return buffer;
}

test("adds a local audio file and plays it", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto("/library?tab=files");

  const input = page.locator('input[type="file"]');
  await input.setInputFiles({
    name: "Nova - Aurora Test.mp3",
    mimeType: "audio/mpeg",
    buffer: makeWavBuffer(),
  });

  await expect(page.getByText("Aurora Test", { exact: true })).toBeVisible({
    timeout: 15_000,
  });

  await page.getByRole("button", { name: /play aurora test/i }).click();
  await expect(page.getByRole("button", { name: "Pause" }).first()).toBeVisible({
    timeout: 15_000,
  });

  const audioState = await page.evaluate(() => {
    const audio = document.querySelector("audio");
    return audio
      ? {
          paused: audio.paused,
          duration: audio.duration,
          usesBlob: audio.currentSrc.startsWith("blob:"),
        }
      : null;
  });
  expect(audioState?.usesBlob).toBe(true);
  expect(audioState?.paused).toBe(false);
});
