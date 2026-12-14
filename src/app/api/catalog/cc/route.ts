import { NextResponse } from "next/server";
import { handleApiError, jsonError, parseLimit, publicCache } from "@/lib/api";
import { OpenverseError, searchCcAudio } from "@/lib/openverse";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim().slice(0, 200) ?? "";
  const page = Math.max(parseLimit(searchParams.get("page"), 1, 50), 1);
  const limit = parseLimit(searchParams.get("limit"), 24, 50);

  try {
    const result = await searchCcAudio(query, page, limit);
    return NextResponse.json(result, { headers: publicCache(600) });
  } catch (error) {
    if (error instanceof OpenverseError) {
      return jsonError("Creative Commons catalog is busy — try again shortly", 503);
    }
    return handleApiError(error);
  }
}
