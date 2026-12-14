import { create } from "zustand";
import { seekAudio, setAudioVolume } from "@/lib/audio-controller";
import type { Track } from "@/lib/types";

export type RepeatMode = "off" | "all" | "one";

interface PlayerState {
  queue: Track[];
  currentIndex: number;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  muted: boolean;
  shuffle: boolean;
  repeat: RepeatMode;
  isNowPlayingOpen: boolean;
  error: string | null;

  playQueue: (tracks: Track[], startIndex?: number) => void;
  playTrack: (track: Track, context?: Track[]) => void;
  togglePlay: () => void;
  next: () => void;
  previous: () => void;
  jumpTo: (index: number) => void;
  handleTrackEnded: () => void;
  seek: (seconds: number) => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  addToQueue: (track: Track) => void;
  playNext: (track: Track) => void;
  removeFromQueue: (index: number) => void;
  clearQueue: () => void;
  setCurrentTime: (time: number) => void;
  setDuration: (duration: number) => void;
  setIsPlaying: (playing: boolean) => void;
  setError: (error: string | null) => void;
  setNowPlayingOpen: (open: boolean) => void;
}

const initial = {
  queue: [] as Track[],
  currentIndex: -1,
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  volume: 0.8,
  muted: false,
  shuffle: false,
  repeat: "off" as RepeatMode,
  isNowPlayingOpen: false,
  error: null as string | null,
};

export const usePlayerStore = create<PlayerState>((set, get) => ({
  ...initial,

  playQueue: (tracks, startIndex = 0) => {
    const playable = tracks.filter((track) => track.isStreamable);
    if (playable.length === 0) {
      set({ error: "None of these tracks can be streamed right now." });
      return;
    }
    const requested = tracks[startIndex];
    const resolvedIndex = requested
      ? playable.findIndex((track) => track.id === requested.id)
      : 0;
    const index = resolvedIndex >= 0 ? resolvedIndex : 0;
    set({
      queue: playable,
      currentIndex: index,
      isPlaying: true,
      currentTime: 0,
      duration: playable[index]?.duration ?? 0,
      error: null,
    });
  },

  playTrack: (track, context = [track]) => {
    const index = context.findIndex((item) => item.id === track.id);
    get().playQueue(context, index >= 0 ? index : 0);
  },

  togglePlay: () => {
    const { currentIndex, queue, isPlaying } = get();
    if (currentIndex < 0 || !queue[currentIndex]) return;
    set({ isPlaying: !isPlaying, error: null });
  },

  next: () => {
    const { queue, currentIndex, shuffle, repeat } = get();
    if (queue.length === 0) return;
    if (shuffle && queue.length > 1) {
      let nextIndex = currentIndex;
      while (nextIndex === currentIndex) {
        nextIndex = Math.floor(Math.random() * queue.length);
      }
      set({ currentIndex: nextIndex, currentTime: 0, isPlaying: true, error: null });
      return;
    }
    if (currentIndex < queue.length - 1) {
      set({
        currentIndex: currentIndex + 1,
        currentTime: 0,
        isPlaying: true,
        error: null,
      });
      return;
    }
    if (repeat === "all") {
      set({ currentIndex: 0, currentTime: 0, isPlaying: true, error: null });
      return;
    }
    set({ isPlaying: false });
  },

  previous: () => {
    const { queue, currentIndex, currentTime, repeat } = get();
    if (queue.length === 0) return;
    if (currentTime > 3) {
      get().seek(0);
      return;
    }
    if (currentIndex > 0) {
      set({ currentIndex: currentIndex - 1, currentTime: 0, isPlaying: true });
      return;
    }
    if (repeat === "all") {
      set({ currentIndex: queue.length - 1, currentTime: 0, isPlaying: true });
      return;
    }
    get().seek(0);
  },

  jumpTo: (index) => {
    const { queue } = get();
    if (index < 0 || index >= queue.length) return;
    set({
      currentIndex: index,
      currentTime: 0,
      isPlaying: true,
      error: null,
    });
  },

  handleTrackEnded: () => {
    const { repeat } = get();
    if (repeat === "one") {
      seekAudio(0);
      set({ currentTime: 0, isPlaying: true });
      return;
    }
    get().next();
  },

  seek: (seconds) => {
    const { duration } = get();
    const nextTime = Math.min(Math.max(seconds, 0), duration || seconds || 0);
    seekAudio(nextTime);
    set({ currentTime: nextTime });
  },

  setVolume: (volume) => {
    const nextVolume = Math.min(Math.max(volume, 0), 1);
    const nextMuted = nextVolume === 0;
    set({ volume: nextVolume, muted: nextMuted });
    setAudioVolume(nextVolume, nextMuted);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("noke:volume", String(nextVolume));
    }
  },

  toggleMute: () => {
    const muted = !get().muted;
    set({ muted });
    setAudioVolume(get().volume, muted);
  },

  toggleShuffle: () => set({ shuffle: !get().shuffle }),

  cycleRepeat: () => {
    const order: RepeatMode[] = ["off", "all", "one"];
    const current = order.indexOf(get().repeat);
    set({ repeat: order[(current + 1) % order.length] });
  },

  addToQueue: (track) => {
    const { queue, currentIndex } = get();
    if (queue.some((item) => item.id === track.id)) return;
    const nextQueue = [...queue, track];
    set({
      queue: nextQueue,
      currentIndex: currentIndex < 0 ? 0 : currentIndex,
    });
  },

  playNext: (track) => {
    const { queue, currentIndex } = get();
    const withoutTrack = queue.filter((item) => item.id !== track.id);
    const insertAt = Math.max(currentIndex + 1, 0);
    const nextQueue = [
      ...withoutTrack.slice(0, insertAt),
      track,
      ...withoutTrack.slice(insertAt),
    ];
    set({ queue: nextQueue });
  },

  removeFromQueue: (index) => {
    const { queue, currentIndex, isPlaying } = get();
    if (index < 0 || index >= queue.length) return;
    const removingCurrent = index === currentIndex;
    const nextQueue = queue.filter((_, itemIndex) => itemIndex !== index);
    if (nextQueue.length === 0) {
      set({
        queue: [],
        currentIndex: -1,
        isPlaying: false,
        currentTime: 0,
        duration: 0,
        isNowPlayingOpen: false,
      });
      return;
    }
    let nextIndex = currentIndex;
    if (index < currentIndex) nextIndex -= 1;
    if (removingCurrent) nextIndex = Math.min(currentIndex, nextQueue.length - 1);
    set({
      queue: nextQueue,
      currentIndex: nextIndex,
      isPlaying: removingCurrent ? false : isPlaying,
      currentTime: removingCurrent ? 0 : get().currentTime,
    });
  },

  clearQueue: () =>
    set({
      queue: [],
      currentIndex: -1,
      isPlaying: false,
      currentTime: 0,
      duration: 0,
      isNowPlayingOpen: false,
    }),

  setCurrentTime: (currentTime) => set({ currentTime }),
  setDuration: (duration) => set({ duration: Number.isFinite(duration) ? duration : 0 }),
  setIsPlaying: (isPlaying) => set({ isPlaying }),
  setError: (error) => set({ error }),
  setNowPlayingOpen: (isNowPlayingOpen) => set({ isNowPlayingOpen }),
}));

export const useCurrentTrack = () =>
  usePlayerStore((state) => state.queue[state.currentIndex] ?? null);
