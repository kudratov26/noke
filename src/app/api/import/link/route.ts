import { NextResponse } from "next/server";
import { jsonError, publicCache } from "@/lib/api";

type Source = "spotify" | "soundcloud" | "youtube";

const ALLOWED_HOSTS: Record<string, Source> = {
  "open.spotify.com": "spotify",
  "play.spotify.com": "spotify",
  "soundcloud.com": "soundcloud",
  "m.soundcloud.com": "soundcloud",
  "youtube.com": "youtube",
  "www.youtube.com": "youtube",
  "m.youtube.com": "youtube",
  "music.youtube.com": "youtube",
  "youtu.be": "youtube",
};

const OEMBED_URLS: Record<Source, (input: string) => string> = {
  spotify: (input) => `https://open.spotify.com/oembed?url=${encodeURIComponent(input)}`,
  soundcloud: (input) =>
    `https://soundcloud.com/oembed?url=${encodeURIComponent(input)}&format=json`,
  // YouTube metadata only (title/channel/thumbnail). Audio is never
  // fetched, extracted, or proxied from YouTube.
  youtube: (input) =>
    `https://www.youtube.com/oembed?url=${encodeURIComponent(input)}&format=json`,
};

function detectSource(raw: string): Source | null {
  try {
    const url = new URL(raw);
    return ALLOWED_HOSTS[url.hostname] ?? null;
  } catch {
    return null;
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const input = searchParams.get("url")?.trim() ?? "";
  if (!input) return jsonError("url query param is required", 400);

  const source = detectSource(input);
  if (!source) {
    return jsonError("Only Spotify, SoundCloud, and YouTube links are supported", 400);
  }

  const oembedUrl = OEMBED_URLS[source](input);

  try {
    const response = await fetch(oembedUrl, {
      headers: { Accept: "application/json" },
      next: { revalidate: 300 },
    });
    if (!response.ok) {
      return jsonError("Could not read that link. It may be private or removed.", 422);
    }
    const data = (await response.json()) as {
      title?: string;
      author_name?: string;
      author_url?: string;
      thumbnail_url?: string;
      html?: string;
    };
    return NextResponse.json(
      {
        source,
        title: data.title ?? "Untitled link",
        author: data.author_name ?? "",
        authorUrl: data.author_url ?? "",
        thumbnail: data.thumbnail_url ?? "",
        url: input,
      },
      { headers: publicCache(300) },
    );
  } catch {
    return jsonError("Could not reach that service right now", 502);
  }
}
