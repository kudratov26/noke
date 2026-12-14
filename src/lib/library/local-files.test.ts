import "fake-indexeddb/auto";
import { describe, expect, it } from "vitest";
import {
  addLocalFile,
  getLocalFile,
  parseFileName,
  removeLocalFile,
} from "./local-files";
import { resetLibraryForTests } from "./db";
import { beforeEach } from "vitest";

beforeEach(async () => {
  await resetLibraryForTests();
});

describe("parseFileName", () => {
  it("splits artist - title filenames", () => {
    expect(parseFileName("Daft Punk - One More Time.mp3")).toEqual({
      artist: "Daft Punk",
      title: "One More Time",
    });
  });

  it("falls back to title only", () => {
    expect(parseFileName("rainy-day.wav")).toEqual({
      title: "rainy-day",
      artist: "Local file",
    });
  });
});

describe("local files storage", () => {
  it("stores a file blob and retrieves it", async () => {
    const blob = new Blob(["fake-audio"], { type: "audio/mpeg" });
    const track = await addLocalFile(blob, "Nova - Aurora.mp3");
    expect(track).not.toBeNull();
    expect(track?.id.startsWith("localfile-")).toBe(true);
    expect(track?.isStreamable).toBe(true);

    const record = await getLocalFile(track!.id);
    expect(record?.name).toBe("Nova - Aurora.mp3");
    expect(record?.size).toBe(blob.size);

    await removeLocalFile(track!.id);
    expect(await getLocalFile(track!.id)).toBeUndefined();
  });
});
