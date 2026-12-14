import { NextResponse } from "next/server";
import { handleApiError, jsonError, publicCache } from "@/lib/api";
import { OpenverseError, getCcAudioById } from "@/lib/openverse";

const UUID_PATTERN = /^[a-zA-Z0-9-]{8,128}$/;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!UUID_PATTERN.test(id)) return jsonError("Invalid Creative Commons id", 400);

  try {
    const result = await getCcAudioById(id);
    if (!result) return jsonError("Track not found", 404);
    return NextResponse.json({ track: result.track }, { headers: publicCache(600) });
  } catch (error) {
    if (error instanceof OpenverseError) {
      return jsonError("Creative Commons catalog is busy — try again shortly", 503);
    }
    return handleApiError(error);
  }
}
