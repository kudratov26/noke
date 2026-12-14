"use client";

import { ExternalLink } from "lucide-react";
import { Artwork } from "@/components/artwork";
import { LikeButton } from "@/components/library/like-button";
import { PlayButton } from "@/components/play-button";
import { formatDuration } from "@/lib/format";
import type { Track } from "@/lib/types";

export function CcTrackCard({
  track,
  tracks,
  index,
}: {
  track: Track;
  tracks: Track[];
  index: number;
}) {
  return (
    <article className="group min-w-0">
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
          {track.license ?? "CC"}
        </span>
        <LikeButton
          track={track}
          size="sm"
          className="absolute top-2.5 right-2.5 bg-ink/60 backdrop-blur hover:bg-ink/80"
        />
      </div>
      <div className="mt-3 min-w-0">
        <h3 className="truncate text-sm font-semibold tracking-tight">{track.title}</h3>
        <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-fog">
          <span className="truncate">{track.artist.name}</span>
          <span aria-hidden>·</span>
          <span className="shrink-0 tabular-nums">{formatDuration(track.duration)}</span>
          {track.permalink && (
            <a
              href={track.permalink}
              target="_blank"
              rel="noreferrer"
              aria-label={`View ${track.title} on its source site`}
              className="shrink-0 text-fog transition hover:text-acid"
            >
              <ExternalLink className="size-3" />
            </a>
          )}
        </p>
      </div>
    </article>
  );
}
