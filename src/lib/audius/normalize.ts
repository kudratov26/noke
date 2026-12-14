import type {
  AudiusArtwork,
  AudiusPlaylist,
  AudiusTrack,
  AudiusUser,
} from "@/lib/audius/raw-types";
import type { ArtistDetail, ArtistSummary, Artwork, Playlist, Track } from "@/lib/types";

function cleanString(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export function normalizeArtwork(raw?: AudiusArtwork | null): Artwork | undefined {
  if (!raw) return undefined;
  const small = cleanString(raw["150x150"]);
  const medium = cleanString(raw["480x480"]);
  const large = cleanString(raw["1000x1000"]);
  if (!small && !medium && !large) return undefined;
  return {
    small,
    medium,
    large,
    mirrors: Array.isArray(raw.mirrors)
      ? raw.mirrors.filter((mirror): mirror is string => typeof mirror === "string")
      : [],
  };
}

export function normalizeArtist(raw?: AudiusUser | null): ArtistSummary {
  return {
    id: raw?.id ?? "unknown",
    name: cleanString(raw?.name) ?? cleanString(raw?.handle) ?? "Unknown artist",
    handle: cleanString(raw?.handle) ?? "unknown",
    avatar: normalizeArtwork(raw?.profile_picture),
    verified: Boolean(raw?.is_verified),
    followerCount: raw?.follower_count ?? 0,
    trackCount: raw?.track_count ?? 0,
  };
}

export function normalizeTrack(raw: AudiusTrack): Track {
  return {
    id: raw.id,
    title: cleanString(raw.title) ?? "Untitled",
    duration: raw.duration ?? 0,
    genre: cleanString(raw.genre) ?? "Uncategorized",
    mood: cleanString(raw.mood),
    artwork: normalizeArtwork(raw.artwork),
    artist: normalizeArtist(raw.user),
    playCount: raw.play_count ?? 0,
    favoriteCount: raw.favorite_count ?? 0,
    isDownloadable: Boolean(raw.is_downloadable),
    isStreamable: raw.is_streamable !== false && raw.is_stream_gated !== true,
    permalink: cleanString(raw.permalink),
    description: cleanString(raw.description),
    releaseDate: cleanString(raw.release_date) ?? cleanString(raw.created_at),
  };
}

export function normalizePlaylist(raw: AudiusPlaylist): Playlist {
  const tracks = Array.isArray(raw.tracks) ? raw.tracks.map(normalizeTrack) : undefined;
  return {
    id: raw.id,
    name: cleanString(raw.playlist_name) ?? "Untitled playlist",
    description: cleanString(raw.description),
    artwork: normalizeArtwork(raw.artwork),
    artist: normalizeArtist(raw.user),
    trackCount: raw.track_count ?? tracks?.length ?? 0,
    isAlbum: Boolean(raw.is_album),
    permalink: cleanString(raw.permalink),
    tracks,
  };
}

export function normalizeArtistDetail(
  raw: AudiusUser,
  tracks: AudiusTrack[],
): ArtistDetail {
  return {
    ...normalizeArtist(raw),
    bio: cleanString(raw.bio),
    location: cleanString(raw.location),
    coverPhoto: normalizeArtwork(raw.cover_photo),
    tracks: tracks.map(normalizeTrack),
  };
}
