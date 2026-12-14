"use client";

import { Pause, Play } from "lucide-react";
import type { MouseEvent } from "react";
import { cn } from "@/lib/cn";
import type { Track } from "@/lib/types";
import { useCurrentTrack, usePlayerStore } from "@/store/player";

const sizes = {
  sm: { button: "size-8", icon: "size-3.5" },
  md: { button: "size-10", icon: "size-4" },
  lg: { button: "size-14", icon: "size-6" },
  xl: { button: "size-16", icon: "size-7" },
} as const;

export function PlayButton({
  tracks,
  index,
  size = "md",
  className,
  label,
}: {
  tracks: Track[];
  index: number;
  size?: keyof typeof sizes;
  className?: string;
  label?: string;
}) {
  const currentTrack = useCurrentTrack();
  const isPlaying = usePlayerStore((state) => state.isPlaying);
  const togglePlay = usePlayerStore((state) => state.togglePlay);
  const playQueue = usePlayerStore((state) => state.playQueue);
  const track = tracks[index];
  const isActive = Boolean(track && currentTrack?.id === track.id);
  const showPause = isActive && isPlaying;

  const onClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (isActive) {
      togglePlay();
    } else {
      playQueue(tracks, index);
    }
  };

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!track}
      aria-label={
        label ??
        (showPause
          ? `Pause ${track?.title ?? "track"}`
          : `Play ${track?.title ?? "track"}`)
      }
      className={cn(
        "grid shrink-0 place-items-center rounded-full bg-cream text-ink shadow-lg shadow-black/20 transition",
        "hover:scale-105 hover:bg-acid active:scale-95 disabled:opacity-40",
        sizes[size].button,
        className,
      )}
    >
      {showPause ? (
        <Pause className={cn("fill-current", sizes[size].icon)} />
      ) : (
        <Play className={cn("ml-0.5 fill-current", sizes[size].icon)} />
      )}
    </button>
  );
}
