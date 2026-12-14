"use client";

import { BadgeCheck, ChevronLeft, MapPin, Users } from "lucide-react";
import Link from "next/link";
import { Artwork } from "@/components/artwork";
import { PlayAllButton } from "@/components/play-all-button";
import { EmptyState, PageError, PageLoading } from "@/components/states";
import { TrackRow } from "@/components/track-row";
import { useArtist } from "@/hooks/use-catalog";
import { formatCount } from "@/lib/format";

export function ArtistView({ id }: { id: string }) {
  const { data: artist, isLoading, isError, refetch } = useArtist(id);

  if (isLoading) return <PageLoading label="Loading artist…" />;
  if (isError) {
    return (
      <PageError
        title="Artist unavailable."
        body="We couldn't load this artist from the open catalog."
        onRetry={() => refetch()}
      />
    );
  }
  if (!artist) {
    return (
      <EmptyState
        title="Artist not found"
        body="This artist may have left the catalog or the link is incomplete."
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

  return (
    <div className="pb-12">
      <Link
        href="/"
        className="mt-6 inline-flex items-center gap-1.5 text-xs text-fog transition hover:text-cream"
      >
        <ChevronLeft className="size-3.5" />
        Home
      </Link>

      <section className="relative mt-4 overflow-hidden rounded-[2rem] border border-line/70 bg-surface">
        <div className="absolute inset-0">
          <Artwork
            artwork={artist.coverPhoto ?? artist.avatar}
            alt=""
            size="large"
            className="size-full scale-110 opacity-40 blur-2xl"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ink/30" />
        </div>
        <div className="relative flex flex-col gap-6 p-6 sm:flex-row sm:items-end sm:p-8 lg:p-10">
          <Artwork
            artwork={artist.avatar}
            alt={artist.name}
            size="large"
            className="size-36 shrink-0 rounded-full border-2 border-white/10 shadow-2xl sm:size-44 lg:size-52"
          />
          <div className="min-w-0">
            <p className="text-[10px] font-semibold tracking-[0.2em] text-acid uppercase">
              Artist
            </p>
            <h1 className="mt-2 flex flex-wrap items-center gap-2 text-4xl font-medium tracking-[-0.045em] sm:text-5xl lg:text-6xl">
              <span className="truncate">{artist.name}</span>
              {artist.verified && <BadgeCheck className="size-7 shrink-0 text-acid" />}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-fog">
              <span className="flex items-center gap-1.5">
                <Users className="size-3.5" />
                {formatCount(artist.followerCount)} followers
              </span>
              <span>{formatCount(artist.trackCount)} tracks</span>
              {artist.location && (
                <span className="flex items-center gap-1.5">
                  <MapPin className="size-3.5" />
                  {artist.location}
                </span>
              )}
            </div>
            {artist.bio && (
              <p className="mt-4 max-w-2xl text-sm leading-6 text-fog line-clamp-3">
                {artist.bio}
              </p>
            )}
            <div className="mt-6 flex items-center gap-3">
              <PlayAllButton tracks={artist.tracks} label="Play artist" />
              <a
                href={`https://audius.co/${artist.handle}`}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-line px-4 py-2.5 text-sm font-medium text-cream transition hover:border-fog/50 hover:bg-surface"
              >
                Open on Audius
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-10">
        <div className="mb-3 flex items-end justify-between gap-4">
          <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">Tracks</h2>
          <span className="text-xs text-fog">{artist.tracks.length} loaded</span>
        </div>
        {artist.tracks.length === 0 ? (
          <EmptyState
            title="No tracks here yet"
            body="This artist hasn't published streamable tracks in the open catalog."
          />
        ) : (
          <div className="rounded-card border border-line/60 bg-coal/40 p-2 sm:p-3">
            {artist.tracks.map((track, index) => (
              <TrackRow
                key={`${track.id}-${index}`}
                track={track}
                tracks={artist.tracks}
                index={index}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
