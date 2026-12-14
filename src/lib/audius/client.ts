import {
  normalizeArtist,
  normalizeArtistDetail,
  normalizePlaylist,
  normalizeTrack,
} from "@/lib/audius/normalize";
import type { AudiusPlaylist, AudiusTrack, AudiusUser } from "@/lib/audius/raw-types";
import type { ArtistDetail, Playlist, SearchResults, Track } from "@/lib/types";

const API_BASE = "https://api.audius.co/v1";
export const APP_NAME = "NOKE";
const DEFAULT_TTL_MS = 5 * 60 * 1000;
const MAX_CACHE_ENTRIES = 250;

export class AudiusError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "AudiusError";
  }
}

interface CacheEntry {
  expiresAt: number;
  value: unknown;
}

const responseCache = new Map<string, CacheEntry>();

export function clearAudiusCache() {
  responseCache.clear();
}

function readCache<T>(key: string): T | undefined {
  const entry = responseCache.get(key);
  if (!entry) return undefined;
  if (entry.expiresAt <= Date.now()) {
    responseCache.delete(key);
    return undefined;
  }
  return entry.value as T;
}

function writeCache(key: string, value: unknown, ttlMs: number) {
  if (ttlMs <= 0) return;
  if (responseCache.size >= MAX_CACHE_ENTRIES) {
    const oldest = responseCache.keys().next().value;
    if (oldest) responseCache.delete(oldest);
  }
  responseCache.set(key, { expiresAt: Date.now() + ttlMs, value });
}

function buildUrl(
  path: string,
  params: Record<string, string | number | undefined> = {},
) {
  const url = new URL(`${API_BASE}${path}`);
  url.searchParams.set("app_name", APP_NAME);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") url.searchParams.set(key, String(value));
  }
  return url;
}

async function audiusGet<T>(
  path: string,
  params: Record<string, string | number | undefined> = {},
  ttlMs = DEFAULT_TTL_MS,
): Promise<T> {
  const url = buildUrl(path, params);
  const cacheKey = url.toString();
  const cached = readCache<T>(cacheKey);
  if (cached !== undefined) return cached;

  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const headers: Record<string, string> = { Accept: "application/json" };
      if (process.env.AUDIUS_API_KEY) {
        headers["x-api-key"] = process.env.AUDIUS_API_KEY;
      }
      const response = await fetch(url, {
        headers,
        cache: "no-store",
        signal: AbortSignal.timeout(10_000),
      });
      if (!response.ok) {
        throw new AudiusError(
          `Audius request failed with status ${response.status}`,
          response.status >= 500 ? 502 : response.status,
        );
      }
      const payload = (await response.json()) as { data: T };
      writeCache(cacheKey, payload.data, ttlMs);
      return payload.data;
    } catch (error) {
      lastError = error;
      if (attempt === 0) await new Promise((resolve) => setTimeout(resolve, 250));
    }
  }

  if (lastError instanceof AudiusError) throw lastError;
  throw new AudiusError("Audius is unreachable right now", 502);
}

function clampLimit(limit: number, fallback = 20, max = 50) {
  if (!Number.isFinite(limit)) return fallback;
  return Math.min(Math.max(Math.trunc(limit), 1), max);
}

function recordFrom<T>(data: T | T[]): T | undefined {
  return Array.isArray(data) ? data[0] : data;
}

export async function getTrendingTracks(
  options: {
    genre?: string;
    time?: string;
    limit?: number;
  } = {},
): Promise<Track[]> {
  const data = await audiusGet<AudiusTrack[]>("/tracks/trending", {
    genre: options.genre,
    time: options.time ?? "week",
    limit: clampLimit(options.limit ?? 24, 24, 50),
  });
  return (Array.isArray(data) ? data : [])
    .filter((track) => track.is_available !== false)
    .map(normalizeTrack);
}

export async function searchCatalog(query: string, limit = 12): Promise<SearchResults> {
  const trimmed = query.trim().slice(0, 100);
  if (!trimmed) return { tracks: [], artists: [], playlists: [] };
  const safeLimit = clampLimit(limit, 12, 25);
  const [tracks, users, playlists] = await Promise.all([
    audiusGet<AudiusTrack[]>("/tracks/search", { query: trimmed, limit: safeLimit }),
    audiusGet<AudiusUser[]>("/users/search", { query: trimmed, limit: safeLimit }),
    audiusGet<AudiusPlaylist[]>("/playlists/search", {
      query: trimmed,
      limit: safeLimit,
    }),
  ]);
  return {
    tracks: (Array.isArray(tracks) ? tracks : []).map(normalizeTrack),
    artists: (Array.isArray(users) ? users : []).map(normalizeArtist),
    playlists: (Array.isArray(playlists) ? playlists : []).map(normalizePlaylist),
  };
}

export async function getTrackById(id: string): Promise<Track | null> {
  try {
    const data = await audiusGet<AudiusTrack>(`/tracks/${encodeURIComponent(id)}`);
    return data ? normalizeTrack(data) : null;
  } catch (error) {
    if (error instanceof AudiusError && error.status === 404) return null;
    throw error;
  }
}

export async function getArtistById(id: string): Promise<ArtistDetail | null> {
  try {
    const [user, tracks] = await Promise.all([
      audiusGet<AudiusUser>(`/users/${encodeURIComponent(id)}`),
      audiusGet<AudiusTrack[]>(`/users/${encodeURIComponent(id)}/tracks`, {
        limit: 30,
        sort: "plays",
      }),
    ]);
    if (!user) return null;
    return normalizeArtistDetail(user, Array.isArray(tracks) ? tracks : []);
  } catch (error) {
    if (error instanceof AudiusError && error.status === 404) return null;
    throw error;
  }
}

export async function getPlaylistById(id: string): Promise<Playlist | null> {
  try {
    const data = await audiusGet<AudiusPlaylist | AudiusPlaylist[]>(
      `/playlists/${encodeURIComponent(id)}`,
    );
    const playlist = recordFrom(data);
    return playlist ? normalizePlaylist(playlist) : null;
  } catch (error) {
    if (error instanceof AudiusError && error.status === 404) return null;
    throw error;
  }
}

export async function matchTracks(query: string, limit = 5): Promise<Track[]> {
  const trimmed = query.trim().slice(0, 160);
  if (!trimmed) return [];
  const data = await audiusGet<AudiusTrack[]>("/tracks/search", {
    query: trimmed,
    limit: clampLimit(limit, 5, 10),
  });
  return (Array.isArray(data) ? data : []).map(normalizeTrack);
}

export async function fetchAudiusStream(id: string, range?: string | null) {
  const url = buildUrl(`/tracks/${encodeURIComponent(id)}/stream`);
  const headers: Record<string, string> = {};
  if (range) headers.Range = range;
  if (process.env.AUDIUS_API_KEY) headers["x-api-key"] = process.env.AUDIUS_API_KEY;
  return fetch(url, {
    headers,
    redirect: "follow",
    cache: "no-store",
  });
}
