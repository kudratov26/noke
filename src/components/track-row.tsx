"use client";

import { Play, Trash2 } from "lucide-react";
import Link from "next/link";
import { Artwork } from "@/components/artwork";
import { Equalizer } from "@/components/equalizer";
import { AddToPlaylistButton } from "@/components/library/add-to-playlist-button";
import { LikeButton } from "@/components/library/like-button";
import { formatCount, formatDuration } from "@/lib/format";
import { cn } from "@/lib/cn";
import type { Track } from "@/lib/types";
import { useCurrentTrack, usePlayerStore } from "@/store/player";

export function TrackRow({
  track,
  tracks,
  index,
  showArtwork = true,
  onRemove,
}: {
  track: Track;
  tracks: Track[];
  index: number;
  showArtwork?: boolean;
  onRemove?: () => void;
}) {
  const currentTrack = useCurrentTrack();
  const isPlaying = usePlayerStore((state) => state.isPlaying);
  const playQueue = usePlayerStore((state) => state.playQueue);
  const togglePlay = usePlayerStore((state) => state.togglePlay);
  const isActive = currentTrack?.id === track.id;

  const onClick = () => {
    if (isActive) togglePlay();
    else playQueue(tracks, index);
  };

  return (
    <div
      className={cn(
        "group grid grid-cols-[auto_1fr_auto] items-center gap-3 rounded-xl px-2 py-2 transition hover:bg-surface/70 sm:grid-cols-[2rem_auto_1fr_auto_auto]",
        isActive && "bg-surface/60",
      )}
    >
      <button
        type="button"
        onClick={onClick}
        className="hidden size-8 place-items-center rounded-full text-fog transition group-hover:text-cream sm:grid"
        aria-label={
          isActive && isPlaying ? `Pause ${track.title}` : `Play ${track.title}`
        }
      >
        {isActive && isPlaying ? (
          <Equalizer playing className="h-4" />
        ) : (
          <span className="text-xs tabular-nums group-hover:hidden">
            {String(index + 1).padStart(2, "0")}
          </span>
        )}
        {!(isActive && isPlaying) && (
          <Play className="hidden size-3.5 fill-current group-hover:block" />
        )}
      </button>

      {showArtwork && (
        <Artwork
          artwork={track.artwork}
          alt={track.title}
          size="small"
          className="size-11 rounded-lg"
        />
      )}

      <div className="min-w-0">
        <Link
          href={`/track/${track.id}`}
          className={cn(
            "block truncate text-sm font-medium transition hover:text-acid",
            isActive && "text-acid",
          )}
        >
          {track.title}
        </Link>
        <Link
          href={`/artist/${track.artist.id}`}
          className="block truncate text-xs text-fog transition hover:text-cream"
        >
          {track.artist.name}
        </Link>
      </div>

      <span className="hidden text-xs text-fog tabular-nums md:block">
        {formatCount(track.playCount)} plays
      </span>

      <div className="flex items-center gap-0.5">
        <AddToPlaylistButton
          track={track}
          className="inline-flex opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
        />
        <LikeButton track={track} size="sm" />
        {onRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="grid size-7 place-items-center rounded-full text-fog opacity-100 transition hover:text-ember sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
            aria-label={`Remove ${track.title} from this playlist`}
            title="Remove from playlist"
          >
            <Trash2 className="size-3.5" />
          </button>
        )}
        <span className="w-10 text-right text-xs text-fog tabular-nums">
          {formatDuration(track.duration)}
        </span>
      </div>
    </div>
  );
}
