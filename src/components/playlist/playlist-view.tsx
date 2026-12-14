"use client";

import { ChevronLeft, ListMusic } from "lucide-react";
import Link from "next/link";
import { Artwork } from "@/components/artwork";
import { LocalPlaylistView } from "@/components/library/local-playlist-view";
import { PlayAllButton } from "@/components/play-all-button";
import { EmptyState, PageError, PageLoading } from "@/components/states";
import { TrackRow } from "@/components/track-row";
import { usePlaylist } from "@/hooks/use-catalog";
import { formatCount, formatTotalDuration } from "@/lib/format";

export function PlaylistView({ id }: { id: string }) {
  if (id.startsWith("local-")) return <LocalPlaylistView id={id} />;
  return <CatalogPlaylistView id={id} />;
}

function CatalogPlaylistView({ id }: { id: string }) {
  const { data: playlist, isLoading, isError, refetch } = usePlaylist(id);

  if (isLoading) return <PageLoading label="Loading playlist…" />;
  if (isError) {
    return (
      <PageError
        title="Playlist unavailable."
        body="We couldn't load this playlist from the open catalog."
        onRetry={() => refetch()}
      />
    );
  }
  if (!playlist) {
    return (
      <EmptyState
        title="Playlist not found"
        body="This playlist may have been removed or set to private."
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

  const tracks = playlist.tracks ?? [];
  const totalDuration = tracks.reduce((sum, track) => sum + track.duration, 0);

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
            artwork={playlist.artwork}
            alt=""
            size="large"
            className="size-full scale-110 opacity-30 blur-2xl"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ink/30" />
        </div>
        <div className="relative flex flex-col gap-6 p-6 sm:flex-row sm:items-end sm:p-8 lg:p-10">
          <Artwork
            artwork={playlist.artwork}
            alt={playlist.name}
            size="large"
            className="size-40 shrink-0 rounded-2xl border border-white/10 shadow-2xl sm:size-52 lg:size-60"
          />
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.2em] text-acid uppercase">
              <ListMusic className="size-3.5" />
              {playlist.isAlbum ? "Album" : "Playlist"}
            </p>
            <h1 className="mt-2 line-clamp-3 text-4xl font-medium tracking-[-0.045em] sm:text-5xl lg:text-6xl">
              {playlist.name}
            </h1>
            {playlist.description && (
              <p className="mt-3 max-w-2xl text-sm leading-6 text-fog line-clamp-3">
                {playlist.description}
              </p>
            )}
            <p className="mt-3 text-xs text-fog">
              <Link
                href={`/artist/${playlist.artist.id}`}
                className="text-cream transition hover:text-acid"
              >
                {playlist.artist.name}
              </Link>
              {" · "}
              {formatCount(playlist.trackCount)} tracks
              {totalDuration > 0 && ` · ${formatTotalDuration(totalDuration)}`}
            </p>
            <div className="mt-6">
              <PlayAllButton tracks={tracks} label="Play playlist" />
            </div>
          </div>
        </div>
      </section>

      <section className="mt-10">
        <div className="mb-3 flex items-end justify-between gap-4">
          <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">Tracklist</h2>
          <span className="text-xs text-fog">{tracks.length} streamable</span>
        </div>
        {tracks.length === 0 ? (
          <EmptyState
            title="Nothing streamable here"
            body="This playlist is empty or its tracks are not available in this region."
          />
        ) : (
          <div className="rounded-card border border-line/60 bg-coal/40 p-2 sm:p-3">
            {tracks.map((track, index) => (
              <TrackRow
                key={`${track.id}-${index}`}
                track={track}
                tracks={tracks}
                index={index}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
