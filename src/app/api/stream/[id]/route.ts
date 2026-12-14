import { fetchAudiusStream } from "@/lib/audius/client";
import { jsonError } from "@/lib/api";

const ID_PATTERN = /^[a-zA-Z0-9_-]{1,64}$/;
const FORWARDED_HEADERS = [
  "content-type",
  "content-length",
  "content-range",
  "accept-ranges",
  "etag",
  "last-modified",
];

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!ID_PATTERN.test(id)) return jsonError("Invalid track id", 400);

  try {
    const upstream = await fetchAudiusStream(id, request.headers.get("range"));
    if (!upstream.ok && upstream.status !== 206) {
      // Upstream range errors can happen when seeking near the end.
      if (upstream.status === 416) return new Response(null, { status: 416 });
      return jsonError(
        upstream.status === 404 ? "Track not found" : "Stream unavailable",
        upstream.status === 404 ? 404 : 502,
      );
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
    console.error("[stream] upstream error", error);
    return jsonError("Stream unavailable", 502);
  }
}
