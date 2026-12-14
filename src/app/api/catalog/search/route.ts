import { NextResponse } from "next/server";
import { searchCatalog } from "@/lib/audius/client";
import { handleApiError, parseLimit, publicCache } from "@/lib/api";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim().slice(0, 100) ?? "";
  const limit = parseLimit(searchParams.get("limit"), 12, 25);

  if (!query) {
    return NextResponse.json(
      { tracks: [], artists: [], playlists: [] },
      { headers: publicCache(60) },
    );
  }

  try {
    const results = await searchCatalog(query, limit);
    return NextResponse.json(results, { headers: publicCache(180) });
  } catch (error) {
    return handleApiError(error);
  }
}
