import type { Track } from "@/lib/types";

export interface LikedTrack {
  id: string;
  track: Track;
  likedAt: number;
}

export interface LocalPlaylist {
  id: string;
  name: string;
  description?: string;
  tracks: Track[];
  createdAt: number;
  updatedAt: number;
}

export interface LocalFileRecord {
  id: string;
  name: string;
  track: Track;
  blob: Blob;
  size: number;
  addedAt: number;
}

export interface RecentTrack {
  id: string;
  track: Track;
  playedAt: number;
}
