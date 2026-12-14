import Dexie, { type Table } from "dexie";
import type { Track } from "@/lib/types";
import type { LikedTrack, LocalFileRecord, LocalPlaylist, RecentTrack } from "./types";

const DB_NAME = "noke-library";
const RECENT_LIMIT = 50;

class NokeLibraryDatabase extends Dexie {
  likedTracks!: Table<LikedTrack, string>;
  playlists!: Table<LocalPlaylist, string>;
  recentTracks!: Table<RecentTrack, string>;
  localFiles!: Table<LocalFileRecord, string>;

  constructor() {
    super(DB_NAME);
    this.version(1).stores({
      likedTracks: "id, likedAt",
      playlists: "id, updatedAt",
      recentTracks: "id, playedAt",
    });
    this.version(2).stores({
      localFiles: "id, addedAt",
    });
  }
}

let database: NokeLibraryDatabase | null = null;

export function getLibraryDb(): NokeLibraryDatabase | null {
  if (typeof window === "undefined" && typeof indexedDB === "undefined") {
    return null;
  }
  if (!database) {
    database = new NokeLibraryDatabase();
  }
  return database;
}

function makeId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `local-${crypto.randomUUID()}`;
  }
  return `local-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export async function setLiked(track: Track, liked: boolean) {
  const db = getLibraryDb();
  if (!db) return false;
  if (liked) {
    await db.likedTracks.put({ id: track.id, track, likedAt: Date.now() });
  } else {
    await db.likedTracks.delete(track.id);
  }
  return liked;
}

export async function toggleLiked(track: Track) {
  const db = getLibraryDb();
  if (!db) return false;
  const existing = await db.likedTracks.get(track.id);
  if (existing) {
    await db.likedTracks.delete(track.id);
    return false;
  }
  await db.likedTracks.put({ id: track.id, track, likedAt: Date.now() });
  return true;
}

export async function recordPlay(track: Track) {
  const db = getLibraryDb();
  if (!db) return;
  await db.recentTracks.put({ id: track.id, track, playedAt: Date.now() });
  const stale = await db.recentTracks
    .orderBy("playedAt")
    .reverse()
    .offset(RECENT_LIMIT)
    .primaryKeys();
  if (stale.length > 0) {
    await db.recentTracks.bulkDelete(stale);
  }
}

export async function createPlaylist(name: string, description?: string) {
  const db = getLibraryDb();
  if (!db) return null;
  const now = Date.now();
  const playlist: LocalPlaylist = {
    id: makeId(),
    name: name.trim(),
    description: description?.trim() || undefined,
    tracks: [],
    createdAt: now,
    updatedAt: now,
  };
  await db.playlists.put(playlist);
  return playlist;
}

export async function updatePlaylist(
  id: string,
  changes: Pick<LocalPlaylist, "name" | "description">,
) {
  const db = getLibraryDb();
  if (!db) return;
  await db.playlists.update(id, {
    name: changes.name.trim(),
    description: changes.description?.trim() || undefined,
    updatedAt: Date.now(),
  });
}

export async function deletePlaylist(id: string) {
  const db = getLibraryDb();
  if (!db) return;
  await db.playlists.delete(id);
}

export async function addTrackToPlaylist(playlistId: string, track: Track) {
  const db = getLibraryDb();
  if (!db) return false;
  return db.transaction("rw", db.playlists, async () => {
    const playlist = await db.playlists.get(playlistId);
    if (!playlist) return false;
    if (playlist.tracks.some((item) => item.id === track.id)) return true;
    await db.playlists.put({
      ...playlist,
      tracks: [...playlist.tracks, track],
      updatedAt: Date.now(),
    });
    return true;
  });
}

export async function removeTrackFromPlaylist(playlistId: string, trackId: string) {
  const db = getLibraryDb();
  if (!db) return;
  await db.transaction("rw", db.playlists, async () => {
    const playlist = await db.playlists.get(playlistId);
    if (!playlist) return;
    await db.playlists.put({
      ...playlist,
      tracks: playlist.tracks.filter((track) => track.id !== trackId),
      updatedAt: Date.now(),
    });
  });
}

export async function resetLibraryForTests() {
  const db = getLibraryDb();
  if (db) {
    db.close();
    database = null;
  }
  await Dexie.delete(DB_NAME);
}
