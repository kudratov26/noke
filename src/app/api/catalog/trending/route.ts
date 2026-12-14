import { NextResponse } from "next/server";
import { getTrendingTracks } from "@/lib/audius/client";
import { handleApiError, parseLimit, publicCache } from "@/lib/api";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const genre = searchParams.get("genre")?.trim().slice(0, 60) || undefined;
  const time = searchParams.get("time")?.trim().slice(0, 20) || "week";
  const limit = parseLimit(searchParams.get("limit"), 24, 50);

  try {
    const tracks = await getTrendingTracks({ genre, time, limit });
    return NextResponse.json({ tracks }, { headers: publicCache(300) });
  } catch (error) {
    return handleApiError(error);
  }
}
