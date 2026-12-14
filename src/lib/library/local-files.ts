import type { Track } from "@/lib/types";
import { getLibraryDb } from "./db";
import type { LocalFileRecord } from "./types";

export const LOCAL_FILE_PREFIX = "localfile-";

export function isLocalFileTrack(id: string): boolean {
  return id.startsWith(LOCAL_FILE_PREFIX);
}

export function parseFileName(fileName: string): { title: string; artist: string } {
  const base = fileName.replace(/\.[^.]+$/, "").trim() || fileName;
  const parts = base
    .split(/\s+-\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts.length >= 2) {
    return { artist: parts[0], title: parts.slice(1).join(" - ") };
  }
  return { title: base, artist: "Local file" };
}

export function localFileToTrack(record: LocalFileRecord): Track {
  return record.track;
}

export async function addLocalFile(file: Blob, name: string): Promise<Track | null> {
  const db = getLibraryDb();
  if (!db) return null;

  const { title, artist } = parseFileName(name);
  const id = `${LOCAL_FILE_PREFIX}${crypto.randomUUID?.() ?? `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`}`;

  const track: Track = {
    id,
    title,
    duration: 0,
    genre: "Local",
    artist: {
      id: "local-files",
      name: artist,
      handle: "local",
      verified: false,
      followerCount: 0,
      trackCount: 0,
    },
    playCount: 0,
    favoriteCount: 0,
    isDownloadable: true,
    isStreamable: true,
  };

  const record: LocalFileRecord = {
    id,
    name,
    track,
    blob: file,
    size: file.size,
    addedAt: Date.now(),
  };
  await db.localFiles.put(record);
  return track;
}

export async function getLocalFile(id: string): Promise<LocalFileRecord | undefined> {
  const db = getLibraryDb();
  if (!db) return undefined;
  return db.localFiles.get(id);
}

export async function removeLocalFile(id: string) {
  const db = getLibraryDb();
  if (!db) return;
  await db.localFiles.delete(id);
}

export async function setLocalFileDuration(id: string, duration: number) {
  const db = getLibraryDb();
  if (!db || !Number.isFinite(duration) || duration <= 0) return;
  const record = await db.localFiles.get(id);
  if (!record) return;
  await db.localFiles.put({
    ...record,
    track: { ...record.track, duration },
  });
}
