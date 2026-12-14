import type { Artwork } from "@/lib/types";

type ArtworkSize = "small" | "medium" | "large";

export function artworkCandidates(
  artwork: Artwork | undefined,
  size: ArtworkSize = "large",
): string[] {
  if (!artwork) return [];
  const primary = artwork[size] ?? artwork.large ?? artwork.medium ?? artwork.small;
  if (!primary) return [];

  const candidates = [primary];
  try {
    const path = new URL(primary).pathname;
    for (const mirror of artwork.mirrors) {
      try {
        const mirrorUrl = new URL(mirror);
        const candidate = `${mirrorUrl.origin}${path}`;
        if (!candidates.includes(candidate)) candidates.push(candidate);
      } catch {
        // Ignore malformed mirrors from upstream data.
      }
    }
  } catch {
    // Keep the primary URL even if it is not parseable.
  }
  return candidates;
}

export function artworkUrl(
  artwork: Artwork | undefined,
  size: ArtworkSize = "large",
): string | undefined {
  return artworkCandidates(artwork, size)[0];
}
