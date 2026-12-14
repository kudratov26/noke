import { describe, expect, it } from "vitest";
import { artworkCandidates } from "@/lib/artwork";

describe("artworkCandidates", () => {
  it("returns the primary URL and mirror equivalents", () => {
    const candidates = artworkCandidates(
      {
        large: "https://creator-a.example/content/abc/1000x1000.jpg",
        small: "https://creator-a.example/content/abc/150x150.jpg",
        mirrors: [
          "https://creator-b.example",
          "https://creator-c.example/path",
          "not a url",
        ],
      },
      "large",
    );

    expect(candidates).toEqual([
      "https://creator-a.example/content/abc/1000x1000.jpg",
      "https://creator-b.example/content/abc/1000x1000.jpg",
      "https://creator-c.example/content/abc/1000x1000.jpg",
    ]);
  });

  it("falls back through available sizes", () => {
    expect(
      artworkCandidates({ small: "https://a.example/150.jpg", mirrors: [] }, "large"),
    ).toEqual(["https://a.example/150.jpg"]);
  });

  it("returns nothing without artwork", () => {
    expect(artworkCandidates(undefined)).toEqual([]);
  });
});
