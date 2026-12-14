import { NextResponse } from "next/server";
import { jsonError, publicCache } from "@/lib/api";

type Source = "spotify" | "soundcloud";

const ALLOWED_HOSTS: Record<string, Source> = {
  "open.spotify.com": "spotify",
  "play.spotify.com": "spotify",
  "soundcloud.com": "soundcloud",
  "m.soundcloud.com": "soundcloud",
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
    return jsonError("Only open.spotify.com and soundcloud.com links are supported", 400);
  }

  const oembedUrl =
    source === "spotify"
      ? `https://open.spotify.com/oembed?url=${encodeURIComponent(input)}`
      : `https://soundcloud.com/oembed?url=${encodeURIComponent(input)}&format=json`;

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
      html?: string;
    };
    return NextResponse.json(
      {
        source,
        title: data.title ?? "Untitled playlist",
        author: data.author_name ?? "",
        url: input,
      },
      { headers: publicCache(300) },
    );
  } catch {
    return jsonError("Could not reach that service right now", 502);
  }
}
