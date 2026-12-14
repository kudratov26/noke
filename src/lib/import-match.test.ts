import { describe, expect, it } from "vitest";
import type { Track } from "@/lib/types";
import {
  buildCandidate,
  normalizeForMatch,
  parseImportLine,
  parseImportText,
  scoreTrackCandidate,
} from "./import-match";

function makeTrack(id: string, title: string, artist: string, duration = 200): Track {
  return {
    id,
    title,
    artist: {
      id: `artist-${id}`,
      name: artist,
      handle: artist.toLowerCase().replace(/\s+/g, ""),
      verified: false,
      followerCount: 0,
      trackCount: 0,
    },
    duration,
    genre: "Electronic",
    playCount: 0,
    favoriteCount: 0,
    isDownloadable: false,
    isStreamable: true,
  };
}

describe("parseImportLine", () => {
  it("parses artist - title and numbered lines", () => {
    expect(parseImportLine("1. Daft Punk - One More Time")).toMatchObject({
      title: "Daft Punk",
      artist: "One More Time",
    });
  });

  it("parses optional trailing durations", () => {
    expect(parseImportLine("One More Time - Daft Punk | 5:20")).toMatchObject({
      duration: 320,
    });
    expect(parseImportLine("Title - Artist | 1:02:03")?.duration).toBe(3723);
  });

  it("handles title-only lines", () => {
    expect(parseImportLine("Some Lo-Fi Beat")).toEqual({
      raw: "Some Lo-Fi Beat",
      title: "Some Lo-Fi Beat",
      artist: "",
      duration: undefined,
    });
  });
});

describe("parseImportText", () => {
  it("deduplicates normalized lines and skips blanks", () => {
    const lines = parseImportText("Nova - Aurora\n\nnova - aurora\n");
    expect(lines).toHaveLength(1);
  });
});

describe("normalizeForMatch", () => {
  it("strips accents, features, parentheses, and punctuation", () => {
    expect(normalizeForMatch("Beyoncé - Formation (feat. X)")).toBe("beyonce formation");
  });
});

describe("scoreTrackCandidate", () => {
  it("scores exact title+artist near 1", () => {
    const parsed = parseImportLine("Nova - Aurora")!;
    expect(scoreTrackCandidate(parsed, makeTrack("1", "Aurora", "Nova"))).toBeGreaterThan(
      0.9,
    );
  });

  it("scores unrelated tracks low", () => {
    const parsed = parseImportLine("Nova - Aurora")!;
    expect(
      scoreTrackCandidate(parsed, makeTrack("2", "Zebra", "Someone Else")),
    ).toBeLessThan(0.4);
  });
});

describe("buildCandidate", () => {
  it("picks the best match above threshold", () => {
    const parsed = parseImportLine("Nova - Aurora")!;
    const candidate = buildCandidate(parsed, [
      makeTrack("wrong", "Aurora Borealis", "Other"),
      makeTrack("right", "Aurora", "Nova"),
    ]);
    expect(candidate.match?.id).toBe("right");
    expect(candidate.alternatives).toHaveLength(2);
  });

  it("leaves match null below threshold", () => {
    const parsed = parseImportLine("Completely Unknown Song XYZ")!;
    const candidate = buildCandidate(parsed, [makeTrack("1", "Aurora", "Nova")]);
    expect(candidate.match).toBeNull();
  });
});
