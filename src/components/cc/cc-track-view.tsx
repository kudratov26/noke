"use client";

import { ExternalLink, Heart, Scale } from "lucide-react";
import Link from "next/link";
import { AddToQueueButton } from "@/components/add-to-queue-button";
import { Artwork } from "@/components/artwork";
import { AddToPlaylistButton } from "@/components/library/add-to-playlist-button";
import { LikeButton } from "@/components/library/like-button";
import { PlayButton } from "@/components/play-button";
import { EmptyState, PageError, PageLoading } from "@/components/states";
import { useCcTrack } from "@/hooks/use-catalog";
import { formatDuration } from "@/lib/format";

export function CcTrackView({ id }: { id: string }) {
  const { data: track, isLoading, isError, refetch } = useCcTrack(id);

  if (isLoading) return <PageLoading label="Loading track…" />;
  if (isError) {
    return (
      <PageError
        title="Track unavailable."
        body="We couldn't load this Creative Commons track from Openverse."
        onRetry={() => void refetch()}
      />
    );
  }
  if (!track) {
    return (
      <EmptyState
        title="Track not found"
        body="This CC track may have been removed from its source catalog."
        action={
          <Link
            href="/cc"
            className="rounded-full bg-cream px-4 py-2 text-sm font-medium text-ink transition hover:bg-acid"
          >
            Browse CC music
          </Link>
        }
      />
    );
  }

  return (
    <div className="pb-12">
      <Link
        href="/cc"
        className="mt-6 inline-flex items-center gap-1.5 text-xs text-fog transition hover:text-cream"
      >
        ← Creative Commons
      </Link>

      <section className="relative mt-4 overflow-hidden rounded-[2rem] border border-line/70 bg-surface">
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ink/25" />
        <div className="relative grid gap-8 p-6 sm:p-8 md:grid-cols-[auto_1fr] md:items-end lg:p-10">
          <Artwork
            artwork={track.artwork}
            alt={track.title}
            size="large"
            className="size-52 shrink-0 rounded-2xl border border-white/10 shadow-2xl sm:size-64"
          />
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.2em] text-acid uppercase">
              <Scale className="size-3.5" />
              Creative Commons · {track.license ?? "CC"}
            </p>
            <h1 className="mt-2 line-clamp-3 text-4xl font-medium tracking-[-0.045em] sm:text-5xl lg:text-6xl">
              {track.title}
            </h1>
            <p className="mt-3 text-base text-fog">{track.artist.name}</p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <PlayButton tracks={[track]} index={0} size="lg" />
              <LikeButton track={track} showLabel />
              <AddToQueueButton track={track} />
              <AddToPlaylistButton track={track} variant="labeled" />
              {track.permalink && (
                <a
                  href={track.permalink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium text-fog transition hover:text-cream"
                >
                  Source site <ExternalLink className="size-3.5" />
                </a>
              )}
            </div>

            <dl className="mt-6 grid max-w-lg grid-cols-2 gap-4 border-t border-line/70 pt-5 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-[10px] tracking-wide text-fog uppercase">Length</dt>
                <dd className="mt-1 font-medium tabular-nums">
                  {formatDuration(track.duration)}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] tracking-wide text-fog uppercase">License</dt>
                <dd className="mt-1 font-medium">{track.license ?? "CC"}</dd>
              </div>
              <div>
                <dt className="text-[10px] tracking-wide text-fog uppercase">Source</dt>
                <dd className="mt-1 capitalize">{track.source ?? "Openverse"}</dd>
              </div>
            </dl>

            {track.description && (
              <p className="mt-4 max-w-2xl text-xs leading-5 text-fog">
                {track.description}
              </p>
            )}
            <p className="mt-3 flex items-center gap-1.5 text-xs text-fog">
              <Heart className="size-3.5 text-ember" />
              Liked from the open catalog. Full-length stream.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
