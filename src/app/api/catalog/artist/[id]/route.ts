import { NextResponse } from "next/server";
import { getArtistById } from "@/lib/audius/client";
import { handleApiError, jsonError, publicCache } from "@/lib/api";

const ID_PATTERN = /^[a-zA-Z0-9_-]{1,64}$/;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!ID_PATTERN.test(id)) return jsonError("Invalid artist id", 400);

  try {
    const artist = await getArtistById(id);
    if (!artist) return jsonError("Artist not found", 404);
    return NextResponse.json({ artist }, { headers: publicCache(300) });
  } catch (error) {
    return handleApiError(error);
  }
}
