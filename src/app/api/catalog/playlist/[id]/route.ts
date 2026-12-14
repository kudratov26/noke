import { NextResponse } from "next/server";
import { getPlaylistById } from "@/lib/audius/client";
import { handleApiError, jsonError, publicCache } from "@/lib/api";

const ID_PATTERN = /^[a-zA-Z0-9_-]{1,64}$/;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!ID_PATTERN.test(id)) return jsonError("Invalid playlist id", 400);

  try {
    const playlist = await getPlaylistById(id);
    if (!playlist) return jsonError("Playlist not found", 404);
    return NextResponse.json({ playlist }, { headers: publicCache(300) });
  } catch (error) {
    return handleApiError(error);
  }
}
