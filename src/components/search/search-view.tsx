"use client";

import { ArrowUpRight, Search, X } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AddToQueueButton } from "@/components/add-to-queue-button";
import { ArtistCard } from "@/components/artist-card";
import { Artwork } from "@/components/artwork";
import { PlayButton } from "@/components/play-button";
import { PlaylistCard } from "@/components/playlist-card";
import { EmptyState, PageError } from "@/components/states";
import { TrackRow } from "@/components/track-row";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useSearch } from "@/hooks/use-catalog";
import { formatCount } from "@/lib/format";

const suggestions = ["lofi", "house", "ambient", "electronic", "hip hop", "jazz"];

export function SearchView() {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const debouncedQuery = useDebouncedValue(query, 350);
  const { data, isLoading, isError, refetch, isFetching } = useSearch(debouncedQuery);
  const hasQuery = debouncedQuery.trim().length > 0;

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const next = query.trim();
    const url = next ? `/search?q=${encodeURIComponent(next)}` : "/search";
    window.history.replaceState(null, "", url);
  };

  const tracks = data?.tracks ?? [];
  const artists = data?.artists ?? [];
  const playlists = data?.playlists ?? [];
  const topTrack = tracks[0];
  const hasResults = tracks.length + artists.length + playlists.length > 0;

  return (
    <div className="pb-12">
      <header className="py-8 sm:py-10">
        <p className="text-[10px] font-semibold tracking-[0.22em] text-fog uppercase">
          Search
        </p>
        <h1 className="mt-4 max-w-3xl text-balance text-4xl font-medium tracking-[-0.045em] sm:text-5xl">
          Dig through the <span className="font-display italic">open catalog.</span>
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-6 text-fog">
          Tracks, artists, and playlists from Audius. Full-length results, no locked
          previews.
        </p>

        <form onSubmit={onSubmit} className="relative mt-7 max-w-2xl" role="search">
          <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-fog" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search tracks, artists, moods…"
            aria-label="Search tracks, artists, and playlists"
            autoFocus
            className="h-14 w-full rounded-full border border-line bg-coal/70 pr-12 pl-12 text-base text-cream outline-none transition placeholder:text-fog/70 focus:border-acid/70 focus:bg-surface"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute top-1/2 right-3 grid size-9 -translate-y-1/2 place-items-center rounded-full text-fog transition hover:bg-surface hover:text-cream"
              aria-label="Clear search"
            >
              <X className="size-4" />
            </button>
          )}
        </form>

        {!hasQuery && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-xs text-fog">Try</span>
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => setQuery(suggestion)}
                className="rounded-full border border-line bg-coal/40 px-3 py-1.5 text-xs text-fog transition hover:border-fog/40 hover:text-cream"
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}
      </header>

      {!hasQuery ? (
        <section className="rounded-card border border-line/60 bg-coal/40 p-6 sm:p-8">
          <h2 className="text-xl font-semibold tracking-tight">
            Search without the sign-up
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-fog">
            Noke searches Audius&apos; open catalog on the server and streams straight
            from the track source. Nothing is downloaded or rehosted.
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-cream px-4 py-2.5 text-sm font-medium text-ink transition hover:bg-acid"
          >
            Back to trending <ArrowUpRight className="size-4" />
          </Link>
        </section>
      ) : isError ? (
        <PageError
          title="Search is unavailable."
          body="The catalog didn't answer. Give it another try."
          onRetry={() => refetch()}
        />
      ) : isLoading ? (
        <SearchSkeleton />
      ) : !hasResults ? (
        <EmptyState
          title={`No matches for “${debouncedQuery.trim()}”`}
          body="Try a shorter query, a different spelling, or one of the suggestions above. The open catalog won't have every commercial release."
          action={
            <button
              type="button"
              onClick={() => setQuery("")}
              className="rounded-full bg-cream px-4 py-2 text-sm font-medium text-ink transition hover:bg-acid"
            >
              Clear search
            </button>
          }
        />
      ) : (
        <div className={isFetching ? "opacity-70 transition" : "transition"}>
          <p className="mb-6 text-xs text-fog" aria-live="polite">
            Results for <span className="text-cream">“{debouncedQuery.trim()}”</span>
          </p>

          {topTrack && (
            <section className="mb-9">
              <h2 className="mb-3 text-[10px] font-semibold tracking-[0.2em] text-fog uppercase">
                Top result
              </h2>
              <div className="relative overflow-hidden rounded-card border border-line/70 bg-surface p-5 sm:p-6">
                <div className="absolute inset-0 opacity-25 blur-3xl">
                  <Artwork
                    artwork={topTrack.artwork}
                    alt=""
                    size="large"
                    className="size-full scale-125"
                  />
                </div>
                <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
                  <Artwork
                    artwork={topTrack.artwork}
                    alt={topTrack.title}
                    size="large"
                    className="size-32 shrink-0 rounded-2xl border border-white/10 shadow-xl sm:size-40"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-semibold tracking-[0.18em] text-acid uppercase">
                      {topTrack.genre} · {formatCount(topTrack.playCount)} plays
                    </p>
                    <Link
                      href={`/track/${topTrack.id}`}
                      className="mt-2 block text-2xl font-semibold tracking-[-0.03em] transition hover:text-acid sm:text-3xl"
                    >
                      {topTrack.title}
                    </Link>
                    <Link
                      href={`/artist/${topTrack.artist.id}`}
                      className="mt-1 inline-block text-sm text-fog transition hover:text-cream"
                    >
                      {topTrack.artist.name}
                    </Link>
                    <div className="mt-5 flex flex-wrap items-center gap-3">
                      <PlayButton tracks={tracks} index={0} size="lg" />
                      <AddToQueueButton track={topTrack} />
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {tracks.length > 1 && (
            <section className="mb-10">
              <h2 className="mb-2 text-xl font-semibold tracking-tight">Tracks</h2>
              <div className="rounded-card border border-line/60 bg-coal/40 p-2 sm:p-3">
                {tracks.slice(1, 9).map((track, index) => (
                  <TrackRow
                    key={track.id}
                    track={track}
                    tracks={tracks}
                    index={index + 1}
                  />
                ))}
              </div>
            </section>
          )}

          {artists.length > 0 && (
            <section className="mb-10">
              <div className="mb-3 flex items-end justify-between gap-4">
                <h2 className="text-xl font-semibold tracking-tight">Artists</h2>
                <span className="text-xs text-fog">{artists.length} found</span>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                {artists.slice(0, 10).map((artist) => (
                  <ArtistCard key={artist.id} artist={artist} />
                ))}
              </div>
            </section>
          )}

          {playlists.length > 0 && (
            <section>
              <div className="mb-3 flex items-end justify-between gap-4">
                <h2 className="text-xl font-semibold tracking-tight">Playlists</h2>
                <span className="text-xs text-fog">{playlists.length} found</span>
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-5">
                {playlists.slice(0, 10).map((playlist) => (
                  <PlaylistCard key={playlist.id} playlist={playlist} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}

function SearchSkeleton() {
  return (
    <div aria-label="Loading results" role="status">
      <div className="h-3 w-32 animate-pulse rounded bg-surface" />
      <div className="mt-4 h-52 animate-pulse rounded-card border border-line/60 bg-surface" />
      <div className="mt-8 space-y-2 rounded-card border border-line/60 bg-coal/40 p-4">
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="flex items-center gap-3 py-2">
            <div className="size-11 animate-pulse rounded-lg bg-surface" />
            <div className="flex-1">
              <div className="h-3 w-1/3 animate-pulse rounded bg-surface" />
              <div className="mt-2 h-2.5 w-1/5 animate-pulse rounded bg-surface" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
