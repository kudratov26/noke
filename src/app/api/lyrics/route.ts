import { NextResponse } from "next/server";
import { jsonError, publicCache } from "@/lib/api";
import { cleanTrackTitle, toLyrics, type LrclibResponse } from "@/lib/lyrics";
import type { Lyrics } from "@/lib/types";

const LRCLIB = "https://lrclib.net/api";
const EMPTY: Lyrics = { synced: null, plain: null, instrumental: false };

async function lrclibGet(path: string): Promise<LrclibResponse | null> {
  const response = await fetch(`${LRCLIB}${path}`, {
    headers: {
      "User-Agent": "Noke/0.1.0 (https://github.com/kudratov26/noke)",
      Accept: "application/json",
    },
    next: { revalidate: 86400 },
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`LRCLIB responded ${response.status}`);
  return (await response.json()) as LrclibResponse;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const title = searchParams.get("title")?.trim().slice(0, 200) ?? "";
  const artist = searchParams.get("artist")?.trim().slice(0, 200) ?? "";
  const durationParam = Number.parseInt(searchParams.get("duration") ?? "", 10);

  if (!title || !artist) {
    return jsonError("title and artist are required", 400);
  }

  const params = new URLSearchParams({
    artist_name: artist,
    track_name: cleanTrackTitle(title),
  });
  if (Number.isFinite(durationParam) && durationParam > 0) {
    params.set("duration", String(durationParam));
  }

  try {
    let data = await lrclibGet(`/get?${params}`);
    if (!data) {
      const searchParamsForFallback = new URLSearchParams({
        track_name: cleanTrackTitle(title),
        artist_name: artist,
      });
      const results = await lrclibGet(`/search?${searchParamsForFallback}`);
      const first = Array.isArray(results) ? results[0] : null;
      data = first as LrclibResponse | null;
    }
    const lyrics = data ? toLyrics(data) : EMPTY;
    return NextResponse.json(lyrics, { headers: publicCache(86400) });
  } catch (error) {
    console.error("[lyrics]", error);
    return NextResponse.json(
      { error: "Lyrics are unavailable right now" },
      { status: 502 },
    );
  }
}
