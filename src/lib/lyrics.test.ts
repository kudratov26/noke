import { describe, expect, it } from "vitest";
import { activeLineIndex, cleanTrackTitle, parseLrc, toLyrics } from "./lyrics";

describe("parseLrc", () => {
  it("parses timestamps with minutes, seconds, and centiseconds", () => {
    const lines = parseLrc("[00:12.50]Hello world\n[01:03.250]Second line");
    expect(lines).toEqual([
      { time: 12.5, text: "Hello world" },
      { time: 63.25, text: "Second line" },
    ]);
  });

  it("sorts lines and ignores metadata tags", () => {
    const lines = parseLrc("[ti:Title]\n[00:20.00]Later\n[00:05.00]Earlier");
    expect(lines?.map((l) => l.text)).toEqual(["Earlier", "Later"]);
  });

  it("returns null for empty or tag-only input", () => {
    expect(parseLrc("")).toBeNull();
    expect(parseLrc(null)).toBeNull();
    expect(parseLrc("[ti:Only metadata]")).toBeNull();
  });

  it("keeps empty lyric lines as pauses", () => {
    const lines = parseLrc("[00:10.00]\n[00:12.00]Next");
    expect(lines).toHaveLength(2);
    expect(lines?.[0].text).toBe("");
  });
});

describe("activeLineIndex", () => {
  const lines = [
    { time: 0, text: "a" },
    { time: 10, text: "b" },
    { time: 20, text: "c" },
  ];

  it("returns -1 before the first line", () => {
    expect(activeLineIndex([{ time: 5, text: "x" }], 2)).toBe(-1);
  });

  it("returns the latest line at or before the time", () => {
    expect(activeLineIndex(lines, 0)).toBe(0);
    expect(activeLineIndex(lines, 15)).toBe(1);
    expect(activeLineIndex(lines, 99)).toBe(2);
  });
});

describe("toLyrics", () => {
  it("maps LRCLIB payloads", () => {
    const lyrics = toLyrics({
      syncedLyrics: "[00:01.00]One",
      plainLyrics: "One",
      instrumental: false,
    });
    expect(lyrics.synced).toHaveLength(1);
    expect(lyrics.plain).toBe("One");
    expect(lyrics.instrumental).toBe(false);
  });

  it("defaults empty payloads", () => {
    expect(toLyrics(null)).toEqual({ synced: null, plain: null, instrumental: false });
    expect(toLyrics({ instrumental: true }).instrumental).toBe(true);
  });
});

describe("cleanTrackTitle", () => {
  it("strips featuring suffixes and bracket tags", () => {
    expect(cleanTrackTitle("Song - feat. Someone")).toBe("Song");
    expect(cleanTrackTitle("Song (feat. Someone)")).toBe("Song");
    expect(cleanTrackTitle("Song [Remix]")).toBe("Song");
    expect(cleanTrackTitle("")).toBe("");
  });
});
