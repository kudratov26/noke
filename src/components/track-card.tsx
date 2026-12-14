"use client";

import { MoreHorizontal } from "lucide-react";
import Link from "next/link";
import { Artwork } from "@/components/artwork";
import { PlayButton } from "@/components/play-button";
import { cn } from "@/lib/cn";
import type { Track } from "@/lib/types";

export function TrackCard({
  track,
  tracks,
  index,
  className,
}: {
  track: Track;
  tracks: Track[];
  index: number;
  className?: string;
}) {
  return (
    <article className={cn("group min-w-0", className)}>
      <div className="relative overflow-hidden rounded-2xl border border-line/60 bg-surface">
        <Artwork
          artwork={track.artwork}
          alt={track.title}
          size="medium"
          className="aspect-square transition duration-500 group-hover:scale-[1.03]"
          imageClassName="transition duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent opacity-80" />
        <PlayButton
          tracks={tracks}
          index={index}
          size="md"
          className="absolute right-3 bottom-3 translate-y-1 opacity-100 transition duration-300 group-hover:translate-y-0 md:opacity-0 md:group-hover:opacity-100"
        />
        <span className="absolute top-3 left-3 rounded-full bg-ink/60 px-2 py-1 text-[10px] font-medium tracking-wide text-cream/80 uppercase backdrop-blur">
          {track.genre}
        </span>
      </div>
      <div className="mt-3 flex items-start justify-between gap-2">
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
        <button
          type="button"
          className="mt-0.5 shrink-0 rounded-full p-1 text-fog opacity-0 transition hover:bg-surface hover:text-cream group-hover:opacity-100"
          aria-label={`More options for ${track.title}`}
        >
          <MoreHorizontal className="size-4" />
        </button>
      </div>
    </article>
  );
}
