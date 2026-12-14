import { NextResponse } from "next/server";
import { matchTracks } from "@/lib/audius/client";
import { handleApiError, jsonError } from "@/lib/api";
import {
  buildCandidate,
  parseImportLine,
  parseImportText,
  type ParsedImportLine,
} from "@/lib/import-match";
import type { ImportResult } from "@/lib/types";

const MAX_LINES = 200;

async function resolveLine(parsed: ParsedImportLine) {
  const queries = [
    parsed.artist ? `${parsed.artist} ${parsed.title}` : parsed.title,
    parsed.title,
  ].filter(Boolean);

  const seen = new Set<string>();
  const candidates = [];
  for (const query of queries) {
    const results = await matchTracks(query, 5);
    for (const track of results) {
      if (!seen.has(track.id)) {
        seen.add(track.id);
        candidates.push(track);
      }
    }
    if (candidates.length >= 8) break;
  }
  return { parsed, candidates };
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Expected a JSON body with lines or text", 400);
  }

  const payload = body as { lines?: unknown; text?: unknown };
  let parsedLines: ParsedImportLine[] = [];

  if (typeof payload.text === "string" && payload.text.trim()) {
    parsedLines = parseImportText(payload.text);
  } else if (Array.isArray(payload.lines)) {
    parsedLines = payload.lines
      .filter((line): line is string => typeof line === "string")
      .map((line) => parseImportLine(line))
      .filter((line): line is ParsedImportLine => line !== null);
  }

  if (parsedLines.length === 0) {
    return jsonError("Paste at least one track like “Artist - Title” per line", 400);
  }
  if (parsedLines.length > MAX_LINES) {
    parsedLines = parsedLines.slice(0, MAX_LINES);
  }

  try {
    const chunks: ParsedImportLine[][] = [];
    for (let i = 0; i < parsedLines.length; i += 5) {
      chunks.push(parsedLines.slice(i, i + 5));
    }

    const matched = [];
    const unmatched: string[] = [];

    for (const chunk of chunks) {
      const resolved = await Promise.all(chunk.map(resolveLine));
      for (const { parsed, candidates } of resolved) {
        const candidate = buildCandidate(parsed, candidates);
        if (candidate.match) {
          matched.push(candidate);
        } else {
          unmatched.push(parsed.raw);
        }
      }
    }

    const result: ImportResult = { matched, unmatched };
    return NextResponse.json(result, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
