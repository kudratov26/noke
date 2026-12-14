import { describe, expect, it } from "vitest";
import { CC_TRACK_PREFIX, isCcTrack, normalizeCcAudio } from "./openverse";

describe("normalizeCcAudio", () => {
  it("maps Openverse fields onto the app Track model", () => {
    const track = normalizeCcAudio({
      id: "94594ba3-4ba4-4751-af12-6b211ef9b0fe",
      title: "Keep me Alive.mp3",
      creator: "JekK",
      duration: 164000,
      url: "https://example.com/audio.mp3",
      foreign_landing_url: "https://www.jamendo.com/track/1968662",
      license: "by-nc-nd",
      license_version: "3.0",
      thumbnail: "https://example.com/thumb.jpg",
      provider: "jamendo",
      genres: ["electronic"],
      tags: [{ name: "energetic" }],
      attribution: "JekK is licensed CC BY-NC-ND 3.0",
    });

    expect(track.id).toBe(`${CC_TRACK_PREFIX}94594ba3-4ba4-4751-af12-6b211ef9b0fe`);
    expect(track.title).toBe("Keep me Alive");
    expect(track.duration).toBe(164);
    expect(track.artist.name).toBe("JekK");
    expect(track.genre).toBe("electronic");
    expect(track.license).toBe("CC BY-NC-ND 3.0");
    expect(track.source).toBe("jamendo");
    expect(track.isStreamable).toBe(true);
  });

  it("falls back to CC genre and unknown artist", () => {
    const track = normalizeCcAudio({
      id: "abc",
      title: null,
      creator: null,
      url: "https://x/y.mp3",
    });
    expect(track.title).toBe("Untitled");
    expect(track.artist.name).toBe("Unknown artist");
    expect(track.genre).toBe("Creative Commons");
    expect(track.duration).toBe(0);
  });
});

describe("isCcTrack", () => {
  it("detects cc-prefixed ids", () => {
    expect(isCcTrack("cc-123")).toBe(true);
    expect(isCcTrack("bpP18AM")).toBe(false);
    expect(isCcTrack("localfile-123")).toBe(false);
  });
});
