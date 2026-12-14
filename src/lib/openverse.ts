import type { Track } from "@/lib/types";

export const CC_TRACK_PREFIX = "cc-";
const OPENVERSE = "https://api.openverse.org/v1";

export function isCcTrack(id: string): boolean {
  return id.startsWith(CC_TRACK_PREFIX);
}

interface OpenverseTag {
  name?: string;
}

interface OpenverseAudio {
  id: string;
  title?: string | null;
  creator?: string | null;
  duration?: number | null;
  url?: string | null;
  foreign_landing_url?: string | null;
  license?: string | null;
  license_version?: string | null;
  thumbnail?: string | null;
  provider?: string | null;
  genres?: string[] | null;
  tags?: OpenverseTag[] | null;
  attribution?: string | null;
}

interface OpenverseSearchResponse {
  result_count?: number;
  page_count?: number;
  page?: number;
  results?: OpenverseAudio[];
}

export interface CcSearchResult {
  tracks: Track[];
  page: number;
  pageCount: number;
  resultCount: number;
}

export function normalizeCcAudio(item: OpenverseAudio): Track {
  const title = (item.title?.trim() || "Untitled").replace(
    /\.(mp3|wav|ogg|m4a|flac)$/i,
    "",
  );
  const creator = item.creator?.trim() || "Unknown artist";
  const license = item.license
    ? `CC ${item.license.toUpperCase()}${item.license_version ? ` ${item.license_version}` : ""}`
    : "Creative Commons";
  const genre =
    item.genres?.[0] ?? item.tags?.find((tag) => tag.name)?.name ?? "Creative Commons";

  return {
    id: `${CC_TRACK_PREFIX}${item.id}`,
    title,
    duration: item.duration ? Math.round(item.duration / 1000) : 0,
    genre,
    artwork: item.thumbnail
      ? { medium: item.thumbnail, large: item.thumbnail, mirrors: [] }
      : undefined,
    artist: {
      id: `${CC_TRACK_PREFIX}artist-${item.provider ?? "openverse"}-${creator
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")}`,
      name: creator,
      handle: creator.toLowerCase().replace(/\s+/g, ""),
      verified: false,
      followerCount: 0,
      trackCount: 0,
    },
    playCount: 0,
    favoriteCount: 0,
    isDownloadable: true,
    isStreamable: true,
    permalink: item.foreign_landing_url ?? undefined,
    description: item.attribution ?? undefined,
    license,
    source: item.provider ?? "openverse",
  };
}

export class OpenverseError extends Error {
  constructor(public readonly status: number) {
    super(`Openverse responded ${status}`);
    this.name = "OpenverseError";
  }
}

const SEARCH_CACHE_TTL = 10 * 60 * 1000;
const TRACK_CACHE_TTL = 60 * 60 * 1000;
const searchCache = new Map<string, { at: number; data: CcSearchResult }>();
const trackCache = new Map<
  string,
  { at: number; data: Awaited<ReturnType<typeof getCcAudioById>> }
>();

function cacheSet<K, V>(map: Map<K, V>, key: K, value: V) {
  if (map.size > 200) map.clear();
  map.set(key, value);
}

async function openverseFetch(path: string): Promise<unknown> {
  const init: RequestInit = {
    headers: {
      Accept: "application/json",
      "User-Agent": "Noke/0.1.0 (https://github.com/kudratov26/noke)",
    },
    next: { revalidate: 3600 },
  };

  let response = await fetch(`${OPENVERSE}${path}`, init);
  if (response.status === 429 || response.status >= 500) {
    // Anonymous Openverse access is rate-limited; back off once before failing.
    await new Promise((resolve) => setTimeout(resolve, 800));
    response = await fetch(`${OPENVERSE}${path}`, init);
  }
  if (response.status === 404) return null;
  if (!response.ok) {
    throw new OpenverseError(response.status);
  }
  return response.json();
}

export async function searchCcAudio(
  query: string,
  page = 1,
  pageSize = 24,
): Promise<CcSearchResult> {
  const cacheKey = `${query.trim().toLowerCase()}|${page}|${pageSize}`;
  const cached = searchCache.get(cacheKey);
  if (cached && Date.now() - cached.at < SEARCH_CACHE_TTL) return cached.data;

  const params = new URLSearchParams({
    page: String(page),
    // Openverse anonymous access rejects page_size above 20 with a 401.
    page_size: String(Math.min(Math.max(pageSize, 1), 20)),
    license_type: "all",
    filter_dead: "true",
  });
  const trimmed = query.trim();
  if (trimmed) params.set("q", trimmed.slice(0, 200));

  const data = (await openverseFetch(`/audio/?${params}`)) as OpenverseSearchResponse;
  const results = data?.results ?? [];

  const result: CcSearchResult = {
    tracks: results.filter((item) => item.id && item.url).map(normalizeCcAudio),
    page: data?.page ?? page,
    pageCount: data?.page_count ?? 1,
    resultCount: data?.result_count ?? results.length,
  };
  cacheSet(searchCache, cacheKey, { at: Date.now(), data: result });
  return result;
}

export async function getCcAudioById(id: string): Promise<{
  track: Track;
  streamUrl: string;
} | null> {
  const cached = trackCache.get(id);
  if (cached && Date.now() - cached.at < TRACK_CACHE_TTL) return cached.data;

  const data = (await openverseFetch(
    `/audio/${encodeURIComponent(id)}/`,
  )) as OpenverseAudio | null;
  if (!data?.id || !data.url) return null;
  const result = { track: normalizeCcAudio(data), streamUrl: data.url };
  cacheSet(trackCache, id, { at: Date.now(), data: result });
  return result;
}
