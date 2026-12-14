"use client";

import {
  AlertCircle,
  Expand,
  ListMusic,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume1,
  Volume2,
  VolumeX,
} from "lucide-react";
import Link from "next/link";
import { useEffect, type CSSProperties } from "react";
import { Artwork } from "@/components/artwork";
import { cn } from "@/lib/cn";
import { formatDuration } from "@/lib/format";
import { useCurrentTrack, usePlayerStore } from "@/store/player";

export function PlayerBar() {
  const track = useCurrentTrack();
  const isPlaying = usePlayerStore((state) => state.isPlaying);
  const currentTime = usePlayerStore((state) => state.currentTime);
  const duration = usePlayerStore((state) => state.duration);
  const volume = usePlayerStore((state) => state.volume);
  const muted = usePlayerStore((state) => state.muted);
  const shuffle = usePlayerStore((state) => state.shuffle);
  const repeat = usePlayerStore((state) => state.repeat);
  const togglePlay = usePlayerStore((state) => state.togglePlay);
  const next = usePlayerStore((state) => state.next);
  const previous = usePlayerStore((state) => state.previous);
  const seek = usePlayerStore((state) => state.seek);
  const setVolume = usePlayerStore((state) => state.setVolume);
  const toggleMute = usePlayerStore((state) => state.toggleMute);
  const toggleShuffle = usePlayerStore((state) => state.toggleShuffle);
  const cycleRepeat = usePlayerStore((state) => state.cycleRepeat);
  const setNowPlayingOpen = usePlayerStore((state) => state.setNowPlayingOpen);
  const error = usePlayerStore((state) => state.error);
  const setError = usePlayerStore((state) => state.setError);

  useEffect(() => {
    if (!error) return;
    const timeout = window.setTimeout(() => setError(null), 6000);
    return () => window.clearTimeout(timeout);
  }, [error, setError]);

  if (!track) return null;

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;
  const volumePercent = muted ? 0 : volume * 100;

  return (
    <div className="fixed right-0 bottom-16 left-0 z-40 border-t border-line/80 bg-coal/90 backdrop-blur-2xl md:bottom-0 md:left-64">
      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 border-b border-ember/25 bg-ember/10 px-4 py-2 text-xs text-ember"
        >
          <AlertCircle className="size-3.5 shrink-0" />
          <span className="min-w-0 flex-1 truncate">{error}</span>
          <button
            type="button"
            onClick={() => setError(null)}
            aria-label="Dismiss error"
            className="shrink-0 rounded-full px-2 py-0.5 transition hover:bg-ember/20"
          >
            Dismiss
          </button>
        </div>
      )}
      <div className="absolute top-0 right-0 left-0 h-[2px] bg-line md:hidden">
        <div className="h-full bg-acid" style={{ width: `${progress}%` }} />
      </div>

      <div className="mx-auto grid max-w-[1600px] grid-cols-[1fr_auto] items-center gap-3 px-3 py-2.5 sm:px-4 md:grid-cols-[minmax(0,1fr)_minmax(20rem,2fr)_minmax(0,1fr)] md:gap-5 md:py-3">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={() => setNowPlayingOpen(true)}
            className="shrink-0"
            aria-label="Open now playing"
          >
            <Artwork
              artwork={track.artwork}
              alt={track.title}
              size="small"
              className="size-12 rounded-xl md:size-14"
            />
          </button>
          <div className="min-w-0">
            <Link
              href={`/track/${track.id}`}
              className="block truncate text-sm font-semibold tracking-tight transition hover:text-acid"
            >
              {track.title}
            </Link>
            <Link
              href={`/artist/${track.artist.id}`}
              className="mt-0.5 block truncate text-xs text-fog transition hover:text-cream"
            >
              {track.artist.name}
            </Link>
          </div>
        </div>

        <div className="flex flex-col items-center gap-1.5">
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={toggleShuffle}
              className={cn(
                "hidden size-8 place-items-center rounded-full transition hover:bg-surface sm:grid",
                shuffle ? "text-acid" : "text-fog hover:text-cream",
              )}
              aria-label="Toggle shuffle"
              aria-pressed={shuffle}
            >
              <Shuffle className="size-4" />
            </button>
            <button
              type="button"
              onClick={previous}
              className="grid size-9 place-items-center rounded-full text-cream transition hover:bg-surface"
              aria-label="Previous track"
            >
              <SkipBack className="size-4 fill-current" />
            </button>
            <button
              type="button"
              onClick={togglePlay}
              className="grid size-10 place-items-center rounded-full bg-cream text-ink transition hover:scale-105 hover:bg-acid active:scale-95"
              aria-label={isPlaying ? "Pause" : "Play"}
            >
              {isPlaying ? (
                <Pause className="size-4 fill-current" />
              ) : (
                <Play className="ml-0.5 size-4 fill-current" />
              )}
            </button>
            <button
              type="button"
              onClick={next}
              className="grid size-9 place-items-center rounded-full text-cream transition hover:bg-surface"
              aria-label="Next track"
            >
              <SkipForward className="size-4 fill-current" />
            </button>
            <button
              type="button"
              onClick={cycleRepeat}
              className={cn(
                "hidden size-8 place-items-center rounded-full transition hover:bg-surface sm:grid",
                repeat !== "off" ? "text-acid" : "text-fog hover:text-cream",
              )}
              aria-label={`Repeat ${repeat}`}
              aria-pressed={repeat !== "off"}
            >
              {repeat === "one" ? (
                <Repeat1 className="size-4" />
              ) : (
                <Repeat className="size-4" />
              )}
            </button>
          </div>

          <div className="hidden w-full max-w-xl items-center gap-2.5 md:flex">
            <span className="w-9 text-right text-[11px] text-fog tabular-nums">
              {formatDuration(currentTime)}
            </span>
            <input
              type="range"
              min={0}
              max={Math.max(duration, 1)}
              step={0.1}
              value={Math.min(currentTime, duration || 0)}
              onChange={(event) => seek(Number(event.target.value))}
              className="noke-range flex-1"
              style={{ "--progress": `${progress}%` } as CSSProperties}
              aria-label="Seek"
            />
            <span className="w-9 text-[11px] text-fog tabular-nums">
              {formatDuration(duration)}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-end gap-1">
          <button
            type="button"
            onClick={() => setNowPlayingOpen(true)}
            className="grid size-9 place-items-center rounded-full text-fog transition hover:bg-surface hover:text-cream"
            aria-label="Open queue and now playing"
          >
            <ListMusic className="size-4" />
          </button>
          <div className="hidden items-center gap-1.5 lg:flex">
            <button
              type="button"
              onClick={toggleMute}
              className="grid size-8 place-items-center rounded-full text-fog transition hover:text-cream"
              aria-label={muted ? "Unmute" : "Mute"}
            >
              {muted || volume === 0 ? (
                <VolumeX className="size-4" />
              ) : volume < 0.5 ? (
                <Volume1 className="size-4" />
              ) : (
                <Volume2 className="size-4" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={muted ? 0 : volume}
              onChange={(event) => setVolume(Number(event.target.value))}
              className="noke-range w-20"
              style={{ "--progress": `${volumePercent}%` } as CSSProperties}
              aria-label="Volume"
            />
          </div>
          <button
            type="button"
            onClick={() => setNowPlayingOpen(true)}
            className="hidden size-9 place-items-center rounded-full text-fog transition hover:bg-surface hover:text-cream sm:grid"
            aria-label="Expand player"
          >
            <Expand className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
