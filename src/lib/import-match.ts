import type { ImportCandidate, Track } from "@/lib/types";

export interface ParsedImportLine {
  raw: string;
  title: string;
  artist: string;
  duration?: number;
}

export function normalizeForMatch(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\bfeat\.?|\bft\.?/g, "")
    .replace(/\(.*?\)|\[.*?\]/g, " ")
    .replace(/[^a-z0-9 ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenSet(value: string): Set<string> {
  return new Set(normalizeForMatch(value).split(" ").filter(Boolean));
}

function tokenSimilarity(a: string, b: string): number {
  const setA = tokenSet(a);
  const setB = tokenSet(b);
  if (setA.size === 0 || setB.size === 0) return 0;
  let intersection = 0;
  for (const token of setA) {
    if (setB.has(token)) intersection += 1;
  }
  // Dice coefficient rewards near-identical short strings well.
  return (2 * intersection) / (setA.size + setB.size);
}

function parseDuration(text: string): number | undefined {
  const match = text.trim().match(/^(?:(\d+):)?(\d{1,2}):(\d{2})$/);
  if (match) {
    const minutes = Number.parseInt(match[2], 10);
    const seconds = Number.parseInt(match[3], 10);
    const hours = match[1] ? Number.parseInt(match[1], 10) : 0;
    return hours * 3600 + minutes * 60 + seconds;
  }
  const plain = text.trim().match(/^(\d{1,3})\.(\d{2})$/);
  if (plain) {
    return Number.parseInt(plain[1], 10) * 60 + Number.parseInt(plain[2], 10);
  }
  return undefined;
}

export function parseImportLine(rawLine: string): ParsedImportLine | null {
  const raw = rawLine
    .trim()
    .replace(/^\d+[.)]\s*/, "")
    .replace(/^["']|["']$/g, "")
    .trim();
  if (!raw) return null;

  const segments = raw.split("|").map((part) => part.trim());
  let duration: number | undefined;
  const maybeDuration = segments[segments.length - 1];
  if (segments.length > 1) {
    duration = parseDuration(maybeDuration);
  }

  const main = duration !== undefined ? segments.slice(0, -1).join(" | ") : raw;
  const parts = main
    .split(/\s+-\s+/)
    .map((part) => part.trim())
    .filter(Boolean);

  if (parts.length >= 2) {
    return { raw, title: parts[0], artist: parts.slice(1).join(" - "), duration };
  }
  return { raw, title: main, artist: "", duration };
}

export function parseImportText(text: string): ParsedImportLine[] {
  const seen = new Set<string>();
  const lines: ParsedImportLine[] = [];
  for (const rawLine of text.split(/\r?\n/)) {
    const parsed = parseImportLine(rawLine);
    if (!parsed) continue;
    const key = normalizeForMatch(`${parsed.artist} ${parsed.title}`);
    if (seen.has(key)) continue;
    seen.add(key);
    lines.push(parsed);
  }
  return lines;
}

function directionalScore(title: string, artist: string, track: Track): number {
  const titleScore = Math.max(
    tokenSimilarity(title, track.title),
    normalizeForMatch(title) === normalizeForMatch(track.title) ? 1 : 0,
  );
  const artistScore = artist ? tokenSimilarity(artist, track.artist.name) : 0.5;
  return titleScore * 0.7 + artistScore * 0.3;
}

export function scoreTrackCandidate(parsed: ParsedImportLine, track: Track): number {
  // Pasted lines arrive as both "Artist - Title" and "Title - Artist";
  // score both readings and keep the better one.
  let score = directionalScore(parsed.title, parsed.artist, track);
  if (parsed.artist) {
    score = Math.max(score, directionalScore(parsed.artist, parsed.title, track));
  }

  if (parsed.duration !== undefined && track.duration > 0) {
    const diff = Math.abs(parsed.duration - track.duration);
    if (diff <= 2) score += 0.08;
    else if (diff <= 10) score += 0.03;
    else if (diff > 45) score -= 0.12;
  }

  return Math.max(0, Math.min(1, score));
}

export const MATCH_THRESHOLD = 0.55;

export function buildCandidate(
  parsed: ParsedImportLine,
  candidates: Track[],
): ImportCandidate {
  const scored = candidates
    .map((track) => ({ track, score: scoreTrackCandidate(parsed, track) }))
    .sort((a, b) => b.score - a.score);

  const best = scored[0];
  const match = best && best.score >= MATCH_THRESHOLD ? best.track : null;

  return {
    query: parsed.raw,
    match,
    alternatives: scored.slice(0, 3).map((entry) => entry.track),
    score: best?.score ?? 0,
  };
}
