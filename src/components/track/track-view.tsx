"use client";

import { BadgeCheck, ChevronLeft, ExternalLink, Heart } from "lucide-react";
import Link from "next/link";
import { AddToQueueButton } from "@/components/add-to-queue-button";
import { Artwork } from "@/components/artwork";
import { AddToPlaylistButton } from "@/components/library/add-to-playlist-button";
import { LikeButton } from "@/components/library/like-button";
import { PlayButton } from "@/components/play-button";
import { EmptyState, PageError, PageLoading } from "@/components/states";
import { TrackRow } from "@/components/track-row";
import { useArtist, useTrack } from "@/hooks/use-catalog";
import { formatCount, formatDuration } from "@/lib/format";
import { isLocalFileTrack } from "@/lib/library/local-files";
import { isCcTrack } from "@/lib/openverse";
import { CcTrackView } from "@/components/cc/cc-track-view";
import { LocalTrackView } from "./local-track-view";

export function TrackView({ id }: { id: string }) {
  if (isLocalFileTrack(id)) return <LocalTrackView id={id} />;
  if (isCcTrack(id)) return <CcTrackView id={id} />;
  return <CatalogTrackView id={id} />;
}

function CatalogTrackView({ id }: { id: string }) {
  const { data: track, isLoading, isError, refetch } = useTrack(id);
  const { data: artist } = useArtist(track?.artist.id ?? null);

  if (isLoading) return <PageLoading label="Loading track…" />;
  if (isError) {
    return (
      <PageError
        title="Track unavailable."
        body="We couldn't load this track from the open catalog."
        onRetry={() => refetch()}
      />
    );
  }
  if (!track) {
    return (
      <EmptyState
        title="Track not found"
        body="This track may have been removed or made private by its artist."
        action={
          <Link
            href="/search"
            className="rounded-full bg-cream px-4 py-2 text-sm font-medium text-ink transition hover:bg-acid"
          >
            Search the catalog
          </Link>
        }
      />
    );
  }

  const related = (artist?.tracks ?? [])
    .filter((item) => item.id !== track.id)
    .slice(0, 6);
  const releaseYear = track.releaseDate
    ? new Date(track.releaseDate).getFullYear()
    : undefined;

  return (
    <div className="pb-12">
      <Link
        href={`/artist/${track.artist.id}`}
        className="mt-6 inline-flex items-center gap-1.5 text-xs text-fog transition hover:text-cream"
      >
        <ChevronLeft className="size-3.5" />
        {track.artist.name}
      </Link>

      <section className="relative mt-4 overflow-hidden rounded-[2rem] border border-line/70 bg-surface">
        <div className="absolute inset-0">
          <Artwork
            artwork={track.artwork}
            alt=""
            size="large"
            className="size-full scale-110 opacity-30 blur-3xl"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ink/25" />
        </div>
        <div className="relative grid gap-8 p-6 sm:p-8 md:grid-cols-[auto_1fr] md:items-end lg:p-10">
          <Artwork
            artwork={track.artwork}
            alt={track.title}
            size="large"
            className="size-52 shrink-0 rounded-2xl border border-white/10 shadow-2xl sm:size-64"
          />
          <div className="min-w-0">
            <p className="text-[10px] font-semibold tracking-[0.2em] text-acid uppercase">
              Track · {track.genre}
            </p>
            <h1 className="mt-2 line-clamp-3 text-4xl font-medium tracking-[-0.045em] sm:text-5xl lg:text-6xl">
              {track.title}
            </h1>
            <Link
              href={`/artist/${track.artist.id}`}
              className="mt-3 inline-flex items-center gap-1.5 text-base text-fog transition hover:text-cream"
            >
              {track.artist.name}
              {track.artist.verified && <BadgeCheck className="size-4 text-acid" />}
            </Link>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              {track.isStreamable ? (
                <PlayButton tracks={[track]} index={0} size="lg" />
              ) : (
                <span className="rounded-full border border-ember/30 bg-ember/10 px-4 py-2.5 text-sm text-ember">
                  Not streamable here
                </span>
              )}
              <LikeButton track={track} showLabel />
              <AddToQueueButton track={track} />
              <AddToPlaylistButton track={track} variant="labeled" />
              {track.permalink && (
                <a
                  href={`https://audius.co${track.permalink}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium text-fog transition hover:text-cream"
                >
                  Audius <ExternalLink className="size-3.5" />
                </a>
              )}
            </div>

            <dl className="mt-6 grid max-w-lg grid-cols-2 gap-4 border-t border-line/70 pt-5 text-sm sm:grid-cols-4">
              <div>
                <dt className="text-[10px] tracking-wide text-fog uppercase">Length</dt>
                <dd className="mt-1 font-medium tabular-nums">
                  {formatDuration(track.duration)}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] tracking-wide text-fog uppercase">Plays</dt>
                <dd className="mt-1 font-medium">{formatCount(track.playCount)}</dd>
              </div>
              <div>
                <dt className="text-[10px] tracking-wide text-fog uppercase">
                  Favorites
                </dt>
                <dd className="mt-1 flex items-center gap-1 font-medium">
                  <Heart className="size-3.5 text-ember" />
                  {formatCount(track.favoriteCount)}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] tracking-wide text-fog uppercase">Released</dt>
                <dd className="mt-1 font-medium">{releaseYear ?? "—"}</dd>
              </div>
            </dl>
            {track.mood && (
              <p className="mt-3 text-xs text-fog">
                Mood <span className="text-cream">{track.mood}</span>
              </p>
            )}
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="mt-10">
          <div className="mb-3 flex items-end justify-between gap-4">
            <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
              More from {track.artist.name}
            </h2>
            <Link
              href={`/artist/${track.artist.id}`}
              className="flex items-center gap-1 text-xs text-fog transition hover:text-cream"
            >
              View artist
            </Link>
          </div>
          <div className="rounded-card border border-line/60 bg-coal/40 p-2 sm:p-3">
            {related.map((item, index) => (
              <TrackRow
                key={`${item.id}-${index}`}
                track={item}
                tracks={artist?.tracks ?? related}
                index={artist?.tracks.findIndex((entry) => entry.id === item.id) ?? index}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
