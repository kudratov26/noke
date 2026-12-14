"use client";

import Link from "next/link";
import { Artwork } from "@/components/artwork";
import { LikeButton } from "@/components/library/like-button";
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
        <LikeButton
          track={track}
          size="sm"
          className="absolute top-2.5 right-2.5 bg-ink/60 backdrop-blur hover:bg-ink/80"
        />
      </div>
      <div className="mt-3 min-w-0">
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
    </article>
  );
}
