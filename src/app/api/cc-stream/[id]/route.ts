import { jsonError } from "@/lib/api";
import { getCcAudioById } from "@/lib/openverse";

const ID_PATTERN = /^[a-zA-Z0-9-]{8,128}$/;
const FORWARDED_HEADERS = [
  "content-type",
  "content-length",
  "content-range",
  "accept-ranges",
  "etag",
  "last-modified",
];

function isPrivateHostname(hostname: string): boolean {
  const host = hostname.toLowerCase();
  if (host === "localhost" || host.endsWith(".localhost")) return true;
  if (host.endsWith(".local") || host.endsWith(".internal") || host.endsWith(".lan"))
    return true;
  // IPv4 private / loopback / link-local ranges.
  const parts = host.split(".");
  if (parts.length === 4 && parts.every((part) => /^\d+$/.test(part))) {
    const [a, b] = parts.map((part) => Number.parseInt(part, 10));
    if (a === 10 || a === 127 || a === 0) return true;
    if (a === 192 && b === 168) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 169 && b === 254) return true;
  }
  if (
    host.includes(":") &&
    (host.startsWith("fe80") ||
      host.startsWith("fc") ||
      host.startsWith("fd") ||
      host === "::1")
  ) {
    return true;
  }
  return false;
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!ID_PATTERN.test(id)) return jsonError("Invalid track id", 400);

  try {
    const resolved = await getCcAudioById(id);
    if (!resolved) return jsonError("Track not found", 404);

    const upstreamUrl = new URL(resolved.streamUrl);
    if (
      upstreamUrl.protocol !== "https:" ||
      isPrivateHostname(upstreamUrl.hostname) ||
      (upstreamUrl.port && upstreamUrl.port !== "443")
    ) {
      return jsonError("Stream unavailable", 502);
    }

    const upstream = await fetch(upstreamUrl, {
      headers: {
        ...(request.headers.get("range")
          ? { Range: request.headers.get("range") as string }
          : {}),
        "User-Agent": "Noke/0.1.0 (https://github.com/kudratov26/noke)",
      },
      redirect: "follow",
    });

    if (!upstream.ok && upstream.status !== 206) {
      if (upstream.status === 416) return new Response(null, { status: 416 });
      return jsonError("Stream unavailable", upstream.status === 404 ? 404 : 502);
    }

    const headers = new Headers();
    for (const name of FORWARDED_HEADERS) {
      const value = upstream.headers.get(name);
      if (value) headers.set(name, value);
    }
    headers.set("Cache-Control", "private, no-store");

    return new Response(upstream.body, {
      status: upstream.status,
      headers,
    });
  } catch (error) {
    console.error("[cc-stream] upstream error", error);
    return jsonError("Stream unavailable", 502);
  }
}
