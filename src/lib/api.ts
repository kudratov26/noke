import { NextResponse } from "next/server";
import { AudiusError } from "@/lib/audius/client";

export function jsonError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

export function handleApiError(error: unknown) {
  if (error instanceof AudiusError) {
    const status = error.status === 429 ? 503 : error.status;
    return jsonError(error.message, status >= 400 && status <= 599 ? status : 502);
  }
  console.error("[api] unexpected error", error);
  return jsonError("Something went wrong while talking to the music catalog", 500);
}

export function parseLimit(value: string | null, fallback = 24, max = 50) {
  if (!value) return fallback;
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(Math.max(parsed, 1), max);
}

export function publicCache(seconds = 300) {
  return {
    "Cache-Control": `public, s-maxage=${seconds}, stale-while-revalidate=${seconds * 2}`,
  };
}
