import { beforeEach, describe, expect, it } from "vitest";
import type { Track } from "@/lib/types";
import { usePlayerStore } from "@/store/player";

function makeTrack(id: string, overrides: Partial<Track> = {}): Track {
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
    ...overrides,
  };
}

beforeEach(() => {
  usePlayerStore.setState({
    queue: [],
    currentIndex: -1,
    isPlaying: false,
    currentTime: 0,
    duration: 0,
    volume: 0.8,
    muted: false,
    shuffle: false,
    repeat: "off",
    isNowPlayingOpen: false,
    error: null,
  });
});

describe("player store", () => {
  it("plays a queue from the requested track", () => {
    const tracks = [makeTrack("a"), makeTrack("b"), makeTrack("c")];
    usePlayerStore.getState().playQueue(tracks, 1);

    expect(usePlayerStore.getState()).toMatchObject({
      currentIndex: 1,
      isPlaying: true,
      duration: 180,
    });
    expect(usePlayerStore.getState().queue[1].id).toBe("b");
  });

  it("skips unstreamable tracks and resolves the selected track", () => {
    const tracks = [makeTrack("gated", { isStreamable: false }), makeTrack("playable")];
    usePlayerStore.getState().playQueue(tracks, 1);

    const state = usePlayerStore.getState();
    expect(state.queue.map((track) => track.id)).toEqual(["playable"]);
    expect(state.currentIndex).toBe(0);
  });

  it("advances and wraps with repeat all", () => {
    const tracks = [makeTrack("a"), makeTrack("b")];
    const store = usePlayerStore.getState();
    store.playQueue(tracks, 0);
    store.next();
    expect(usePlayerStore.getState().currentIndex).toBe(1);
    usePlayerStore.getState().next();
    expect(usePlayerStore.getState().isPlaying).toBe(false);

    usePlayerStore.setState({ repeat: "all", isPlaying: true, currentIndex: 1 });
    usePlayerStore.getState().next();
    expect(usePlayerStore.getState().currentIndex).toBe(0);
    expect(usePlayerStore.getState().isPlaying).toBe(true);
  });

  it("cycles repeat modes", () => {
    usePlayerStore.getState().cycleRepeat();
    expect(usePlayerStore.getState().repeat).toBe("all");
    usePlayerStore.getState().cycleRepeat();
    expect(usePlayerStore.getState().repeat).toBe("one");
    usePlayerStore.getState().cycleRepeat();
    expect(usePlayerStore.getState().repeat).toBe("off");
  });

  it("removes the current track without breaking the queue", () => {
    const tracks = [makeTrack("a"), makeTrack("b"), makeTrack("c")];
    usePlayerStore.getState().playQueue(tracks, 1);
    usePlayerStore.getState().removeFromQueue(1);

    const state = usePlayerStore.getState();
    expect(state.queue.map((track) => track.id)).toEqual(["a", "c"]);
    expect(state.currentIndex).toBe(1);
    expect(state.isPlaying).toBe(false);
  });

  it("adds unique tracks to the end of the queue", () => {
    usePlayerStore.getState().addToQueue(makeTrack("a"));
    usePlayerStore.getState().addToQueue(makeTrack("a"));
    expect(usePlayerStore.getState().queue).toHaveLength(1);
  });

  it("clamps seek and volume values", () => {
    usePlayerStore.setState({ duration: 100 });
    usePlayerStore.getState().seek(250);
    expect(usePlayerStore.getState().currentTime).toBe(100);
    usePlayerStore.getState().seek(-5);
    expect(usePlayerStore.getState().currentTime).toBe(0);
    usePlayerStore.getState().setVolume(2);
    expect(usePlayerStore.getState().volume).toBe(1);
  });
});
