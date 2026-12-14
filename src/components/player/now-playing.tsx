"use client";

import {
  ChevronDown,
  ListMusic,
  MicVocal,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Trash2,
  Volume1,
  Volume2,
  VolumeX,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";
import { Artwork } from "@/components/artwork";
import { Equalizer } from "@/components/equalizer";
import { LikeButton } from "@/components/library/like-button";
import { LyricsPanel } from "@/components/player/lyrics-panel";
import { cn } from "@/lib/cn";
import { formatDuration } from "@/lib/format";
import { useCurrentTrack, usePlayerStore } from "@/store/player";

export function NowPlaying() {
  const [panelTab, setPanelTab] = useState<"queue" | "lyrics">("queue");
  const isOpen = usePlayerStore((state) => state.isNowPlayingOpen);
  const setOpen = usePlayerStore((state) => state.setNowPlayingOpen);
  const track = useCurrentTrack();
  const queue = usePlayerStore((state) => state.queue);
  const currentIndex = usePlayerStore((state) => state.currentIndex);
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
  const jumpTo = usePlayerStore((state) => state.jumpTo);
  const setVolume = usePlayerStore((state) => state.setVolume);
  const toggleMute = usePlayerStore((state) => state.toggleMute);
  const toggleShuffle = usePlayerStore((state) => state.toggleShuffle);
  const cycleRepeat = usePlayerStore((state) => state.cycleRepeat);
  const clearQueue = usePlayerStore((state) => state.clearQueue);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, setOpen]);

  if (!isOpen || !track) return null;

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;
  const volumePercent = muted ? 0 : volume * 100;
  const upcoming = queue.slice(currentIndex + 1, currentIndex + 8);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-ink/95 backdrop-blur-2xl">
      <div className="pointer-events-none fixed inset-0 -z-10 opacity-20 blur-3xl">
        <Artwork
          artwork={track.artwork}
          alt=""
          size="large"
          className="size-full scale-125"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/40 via-ink/80 to-ink" />
      </div>

      <div className="mx-auto flex min-h-full w-full max-w-6xl flex-col px-5 pt-5 pb-8 sm:px-8">
        <header className="flex items-center justify-between">
          <div>
            <p className="text-[10px] font-medium tracking-[0.22em] text-fog uppercase">
              Now playing
            </p>
            <p className="mt-1 text-xs text-fog">Noke · full stream</p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="grid size-11 place-items-center rounded-full border border-line bg-coal/60 text-cream transition hover:bg-surface"
            aria-label="Close now playing"
          >
            <ChevronDown className="size-5" />
          </button>
        </header>

        <div className="grid flex-1 gap-10 py-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16">
          <div className="mx-auto w-full max-w-[28rem]">
            <div className="relative">
              <div className="absolute -inset-6 -z-10 rounded-full bg-acid/10 blur-3xl" />
              <Artwork
                artwork={track.artwork}
                alt={track.title}
                size="large"
                className="aspect-square w-full rounded-[2rem] border border-line/70 shadow-2xl shadow-black/50"
              />
              <span className="absolute top-4 left-4 rounded-full bg-ink/60 px-3 py-1.5 text-[10px] font-medium tracking-[0.16em] text-cream/80 uppercase backdrop-blur">
                {track.genre}
              </span>
            </div>

            <div className="mt-7 flex items-start justify-between gap-4">
              <div className="flex min-w-0 items-center gap-2">
                <div className="min-w-0">
                  <h1 className="truncate text-3xl font-semibold tracking-[-0.03em]">
                    {track.title}
                  </h1>
                  <Link
                    href={`/artist/${track.artist.id}`}
                    className="mt-1 inline-block text-sm text-fog transition hover:text-cream"
                  >
                    {track.artist.name}
                  </Link>
                </div>
                <LikeButton track={track} size="sm" className="mt-0.5" />
              </div>
              <span className="mt-1 shrink-0 text-xs text-fog">
                {formatDuration(track.duration)}
              </span>
            </div>

            <div className="mt-5">
              <input
                type="range"
                min={0}
                max={Math.max(duration, 1)}
                step={0.1}
                value={Math.min(currentTime, duration || 0)}
                onChange={(event) => seek(Number(event.target.value))}
                className="noke-range w-full"
                style={{ "--progress": `${progress}%` } as CSSProperties}
                aria-label="Seek"
              />
              <div className="mt-1.5 flex justify-between text-[11px] text-fog tabular-nums">
                <span>{formatDuration(currentTime)}</span>
                <span>{formatDuration(duration)}</span>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between">
              <button
                type="button"
                onClick={toggleShuffle}
                className={cn(
                  "grid size-10 place-items-center rounded-full transition hover:bg-surface",
                  shuffle ? "text-acid" : "text-fog hover:text-cream",
                )}
                aria-label="Toggle shuffle"
                aria-pressed={shuffle}
              >
                <Shuffle className="size-5" />
              </button>
              <button
                type="button"
                onClick={previous}
                className="grid size-12 place-items-center rounded-full text-cream transition hover:bg-surface"
                aria-label="Previous track"
              >
                <SkipBack className="size-6 fill-current" />
              </button>
              <button
                type="button"
                onClick={togglePlay}
                className="grid size-16 place-items-center rounded-full bg-cream text-ink shadow-xl transition hover:scale-105 hover:bg-acid active:scale-95"
                aria-label={isPlaying ? "Pause" : "Play"}
              >
                {isPlaying ? (
                  <Pause className="size-6 fill-current" />
                ) : (
                  <Play className="ml-1 size-6 fill-current" />
                )}
              </button>
              <button
                type="button"
                onClick={next}
                className="grid size-12 place-items-center rounded-full text-cream transition hover:bg-surface"
                aria-label="Next track"
              >
                <SkipForward className="size-6 fill-current" />
              </button>
              <button
                type="button"
                onClick={cycleRepeat}
                className={cn(
                  "grid size-10 place-items-center rounded-full transition hover:bg-surface",
                  repeat !== "off" ? "text-acid" : "text-fog hover:text-cream",
                )}
                aria-label={`Repeat ${repeat}`}
                aria-pressed={repeat !== "off"}
              >
                {repeat === "one" ? (
                  <Repeat1 className="size-5" />
                ) : (
                  <Repeat className="size-5" />
                )}
              </button>
            </div>

            <div className="mt-5 flex items-center gap-2">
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
                className="noke-range flex-1"
                style={{ "--progress": `${volumePercent}%` } as CSSProperties}
                aria-label="Volume"
              />
            </div>
          </div>

          <section className="min-h-0 rounded-card border border-line/70 bg-coal/50 p-5 backdrop-blur sm:p-6">
            <div className="flex items-center justify-between gap-4">
              <div
                className="flex items-center gap-1 rounded-full border border-line bg-ink/40 p-1"
                role="tablist"
                aria-label="Now playing panel"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={panelTab === "queue"}
                  onClick={() => setPanelTab("queue")}
                  className={cn(
                    "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition",
                    panelTab === "queue"
                      ? "bg-cream text-ink"
                      : "text-fog hover:text-cream",
                  )}
                >
                  <ListMusic className="size-3.5" />
                  Up next
                  <span className="text-[10px] opacity-70">
                    {Math.max(queue.length - 1, 0)}
                  </span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={panelTab === "lyrics"}
                  onClick={() => setPanelTab("lyrics")}
                  className={cn(
                    "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition",
                    panelTab === "lyrics"
                      ? "bg-cream text-ink"
                      : "text-fog hover:text-cream",
                  )}
                >
                  <MicVocal className="size-3.5" />
                  Lyrics
                </button>
              </div>
              {panelTab === "queue" && queue.length > 1 && (
                <button
                  type="button"
                  onClick={clearQueue}
                  className="flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] text-fog transition hover:bg-surface hover:text-cream"
                >
                  <Trash2 className="size-3.5" />
                  Clear
                </button>
              )}
            </div>

            {panelTab === "lyrics" ? (
              <div className="mt-5">
                <LyricsPanel key={track.id} track={track} />
              </div>
            ) : upcoming.length === 0 ? (
              <p className="mt-8 text-sm leading-6 text-fog">
                Nothing queued after this track. Start another mix to keep the music
                going.
              </p>
            ) : (
              <ol className="mt-4 space-y-1">
                {upcoming.map((item, offset) => (
                  <li key={`${item.id}-${offset}`}>
                    <button
                      type="button"
                      onClick={() => jumpTo(currentIndex + 1 + offset)}
                      className="group flex w-full items-center gap-3 rounded-xl p-2 text-left transition hover:bg-surface"
                    >
                      <Artwork
                        artwork={item.artwork}
                        alt=""
                        size="small"
                        className="size-10 rounded-lg"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">
                          {item.title}
                        </span>
                        <span className="block truncate text-xs text-fog">
                          {item.artist.name}
                        </span>
                      </span>
                      <span className="text-xs text-fog tabular-nums">
                        {formatDuration(item.duration)}
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            )}

            <div className="mt-6 flex items-center gap-2 border-t border-line/70 pt-4 text-[11px] text-fog">
              <Equalizer playing={isPlaying} />
              <span>{isPlaying ? "Streaming now" : "Paused"}</span>
              <span className="ml-auto">Full-length audio</span>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
