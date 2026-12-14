"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { getLibraryDb } from "@/lib/library/db";
import type { LocalFileRecord, LocalPlaylist, RecentTrack } from "@/lib/library/types";

export function useLikedTracks() {
  return useLiveQuery(async () => {
    const db = getLibraryDb();
    if (!db) return [];
    const rows = await db.likedTracks.orderBy("likedAt").reverse().toArray();
    return rows.map((row) => row.track);
  }, []);
}

export function useIsLiked(trackId: string | null | undefined) {
  return useLiveQuery(
    async () => {
      if (!trackId) return false;
      const db = getLibraryDb();
      if (!db) return false;
      return Boolean(await db.likedTracks.get(trackId));
    },
    [trackId],
    false,
  );
}

export function useLocalPlaylists() {
  return useLiveQuery<LocalPlaylist[]>(async () => {
    const db = getLibraryDb();
    if (!db) return [];
    return db.playlists.orderBy("updatedAt").reverse().toArray();
  }, []);
}

export function useLocalPlaylist(id: string | null) {
  return useLiveQuery(
    async (): Promise<LocalPlaylist | null> => {
      if (!id) return null;
      const db = getLibraryDb();
      if (!db) return null;
      return (await db.playlists.get(id)) ?? null;
    },
    [id],
    undefined,
  );
}

export function useLocalFiles() {
  return useLiveQuery<LocalFileRecord[]>(async () => {
    const db = getLibraryDb();
    if (!db) return [];
    return db.localFiles.orderBy("addedAt").reverse().toArray();
  }, []);
}

export function useRecentlyPlayed() {
  return useLiveQuery<RecentTrack[]>(async () => {
    const db = getLibraryDb();
    if (!db) return [];
    return db.recentTracks.orderBy("playedAt").reverse().toArray();
  }, []);
}
