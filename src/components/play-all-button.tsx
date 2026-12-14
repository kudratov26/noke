"use client";

import { Play } from "lucide-react";
import { cn } from "@/lib/cn";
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
