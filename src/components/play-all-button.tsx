"use client";

import { Play, Shuffle } from "lucide-react";
import { cn } from "@/lib/cn";
import { shuffleTracks } from "@/lib/shuffle";
import type { Track } from "@/lib/types";
import { usePlayerStore } from "@/store/player";

export function PlayAllButton({
  tracks,
  label = "Play all",
  className,
}: {
  tracks: Track[];
  label?: string;
  className?: string;
}) {
  const playQueue = usePlayerStore((state) => state.playQueue);
  return (
    <button
      type="button"
      onClick={() => playQueue(tracks, 0)}
      disabled={tracks.length === 0}
      className={cn(
        "inline-flex items-center gap-2 rounded-full bg-acid px-5 py-3 text-sm font-semibold text-ink transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40",
        className,
      )}
    >
      <Play className="size-4 fill-current" />
      {label}
    </button>
  );
}

export function ShufflePlayButton({
  tracks,
  label = "Shuffle",
  className,
}: {
  tracks: Track[];
  label?: string;
  className?: string;
}) {
  const playQueue = usePlayerStore((state) => state.playQueue);
  return (
    <button
      type="button"
      onClick={() => playQueue(shuffleTracks(tracks), 0)}
      disabled={tracks.length === 0}
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-line px-4 py-2.5 text-sm font-medium text-cream transition hover:border-fog/50 hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40",
        className,
      )}
    >
      <Shuffle className="size-4" />
      {label}
    </button>
  );
}
