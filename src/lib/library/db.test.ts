import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import type { Track } from "@/lib/types";
import {
  addTrackToPlaylist,
  createPlaylist,
  deletePlaylist,
  getLibraryDb,
  recordPlay,
  removeTrackFromPlaylist,
  resetLibraryForTests,
  setLiked,
  toggleLiked,
  updatePlaylist,
} from "./db";

function makeTrack(id: string): Track {
  return {
    id,
    title: `Track ${id}`,
    duration: 180,
    genre: "Electronic",
    artist: {
      id: "artist-1",
      name: "Nova",
      handle: "nova",
      verified: false,
      followerCount: 0,
      trackCount: 0,
    },
    playCount: 0,
    favoriteCount: 0,
    isDownloadable: false,
    isStreamable: true,
  };
}

beforeEach(async () => {
  await resetLibraryForTests();
});

describe("library database", () => {
  it("toggles liked tracks and persists them", async () => {
    const track = makeTrack("a");
    expect(await toggleLiked(track)).toBe(true);
    expect(await getLibraryDb()?.likedTracks.get("a")).toMatchObject({
      id: "a",
      track: { title: "Track a" },
    });

    expect(await toggleLiked(track)).toBe(false);
    expect(await getLibraryDb()?.likedTracks.get("a")).toBeUndefined();
  });

  it("likes and unlikes idempotently", async () => {
    const track = makeTrack("b");
    await setLiked(track, true);
    await setLiked(track, true);
    expect(await getLibraryDb()?.likedTracks.count()).toBe(1);
    await setLiked(track, false);
    await setLiked(track, false);
    expect(await getLibraryDb()?.likedTracks.count()).toBe(0);
  });

  it("creates, updates, and deletes local playlists", async () => {
    const playlist = await createPlaylist("  Late night  ", "  slow jams ");
    expect(playlist).not.toBeNull();
    if (!playlist) return;
    expect(playlist.id.startsWith("local-")).toBe(true);
    expect(playlist.name).toBe("Late night");
    expect(playlist.description).toBe("slow jams");

    await updatePlaylist(playlist.id, { name: "Earlier evening", description: "  " });
    const updated = await getLibraryDb()?.playlists.get(playlist.id);
    expect(updated?.name).toBe("Earlier evening");
    expect(updated?.description).toBeUndefined();

    await deletePlaylist(playlist.id);
    expect(await getLibraryDb()?.playlists.get(playlist.id)).toBeUndefined();
  });

  it("adds tracks to a playlist once and removes them", async () => {
    const playlist = await createPlaylist("Favorites mix");
    if (!playlist) return;
    const track = makeTrack("a");

    expect(await addTrackToPlaylist(playlist.id, track)).toBe(true);
    expect(await addTrackToPlaylist(playlist.id, track)).toBe(true);
    expect((await getLibraryDb()?.playlists.get(playlist.id))?.tracks).toHaveLength(1);

    await removeTrackFromPlaylist(playlist.id, "a");
    expect((await getLibraryDb()?.playlists.get(playlist.id))?.tracks).toHaveLength(0);
  });

  it("caps recently played tracks at 50", async () => {
    for (let index = 0; index < 55; index += 1) {
      await recordPlay(makeTrack(`track-${index}`));
    }
    expect(await getLibraryDb()?.recentTracks.count()).toBe(50);
  });
});
