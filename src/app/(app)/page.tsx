"use client";

import { ArrowUpRight, Clock3, Play, RefreshCw, Sparkles } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Artwork } from "@/components/artwork";
import { PlayButton } from "@/components/play-button";
import { TrackCard } from "@/components/track-card";
import { TrackRow } from "@/components/track-row";
import { useTrending } from "@/hooks/use-catalog";
import { cn } from "@/lib/cn";
import { formatCount } from "@/lib/format";

const genres = [
  "All",
  "Electronic",
  "Hip-Hop/R&B",
  "Lo-Fi",
  "House",
  "Ambient",
  "Alternative",
] as const;

export default function HomePage() {
  const [genre, setGenre] = useState<string>("All");
  const {
    data: tracks,
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useTrending(genre === "All" ? undefined : genre);

  const featured = tracks?.[0];
  const quickPicks = tracks?.slice(6, 12) ?? [];

  return (
    <div className="pb-10">
      <header className="flex flex-col gap-5 py-8 sm:py-10 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.22em] text-fog uppercase">
            <span className="size-1.5 rounded-full bg-acid" />
            Open catalog · full-length streams
          </p>
          <h1 className="mt-4 max-w-2xl text-balance text-4xl font-medium tracking-[-0.045em] sm:text-5xl lg:text-6xl">
            Find your next <span className="font-display italic">repeat.</span>
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-6 text-fog sm:text-base">
            Full songs from Audius and open catalogs. No ads, no account, no 30-second
            catch.
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs text-fog">
          <span className="flex items-center gap-1.5 rounded-full border border-line px-3 py-2">
            <Sparkles className="size-3.5 text-acid" />
            Powered by Audius
          </span>
          <span className="hidden items-center gap-1.5 rounded-full border border-line px-3 py-2 sm:flex">
            <Clock3 className="size-3.5" />
            Updated hourly
          </span>
        </div>
      </header>

      <div className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6">
        {genres.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setGenre(item)}
            className={cn(
              "shrink-0 rounded-full border px-4 py-2 text-xs font-medium transition",
              genre === item
                ? "border-acid bg-acid text-ink"
                : "border-line bg-coal/40 text-fog hover:border-fog/40 hover:text-cream",
            )}
            aria-pressed={genre === item}
          >
            {item}
          </button>
        ))}
      </div>

      {isError ? (
        <section className="mt-8 rounded-card border border-ember/20 bg-ember/[0.05] p-8">
          <h2 className="text-lg font-semibold">The catalog is taking a breather.</h2>
          <p className="mt-2 max-w-md text-sm leading-6 text-fog">
            We couldn&apos;t reach Audius just now. Your playlists are safe — try again in
            a moment.
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-cream px-4 py-2 text-sm font-medium text-ink transition hover:bg-acid"
          >
            <RefreshCw className={cn("size-4", isFetching && "animate-spin")} />
            Try again
          </button>
        </section>
      ) : (
        <>
          {isLoading || !featured ? (
            <FeaturedSkeleton />
          ) : (
            <section className="relative mt-7 overflow-hidden rounded-[2rem] border border-line/70 bg-surface">
              <div className="absolute inset-0">
                <Artwork
                  artwork={featured.artwork}
                  alt=""
                  size="large"
                  className="size-full scale-105 opacity-45 blur-2xl"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ink/20" />
              </div>
              <div className="relative grid gap-6 p-5 sm:p-7 lg:grid-cols-[1fr_auto] lg:items-center lg:p-10">
                <div className="flex min-w-0 items-center gap-5 sm:gap-7">
                  <Artwork
                    artwork={featured.artwork}
                    alt={featured.title}
                    size="large"
                    className="size-28 shrink-0 rounded-2xl border border-white/10 shadow-2xl sm:size-40 lg:size-48"
                  />
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold tracking-[0.2em] text-acid uppercase">
                      Trending now · {featured.genre}
                    </p>
                    <h2 className="mt-2 line-clamp-2 text-2xl font-semibold tracking-[-0.03em] sm:text-4xl">
                      {featured.title}
                    </h2>
                    <Link
                      href={`/artist/${featured.artist.id}`}
                      className="mt-2 inline-block text-sm text-fog transition hover:text-cream"
                    >
                      {featured.artist.name}
                    </Link>
                    <p className="mt-3 hidden max-w-md text-sm leading-6 text-fog sm:block">
                      {formatCount(featured.playCount)} plays ·{" "}
                      {featured.duration ? "Full track" : "Open stream"} · No ads
                    </p>
                    <div className="mt-5 flex items-center gap-3">
                      <PlayButton tracks={tracks ?? [featured]} index={0} size="lg" />
                      <Link
                        href={`/artist/${featured.artist.id}`}
                        className="hidden items-center gap-1.5 text-xs font-medium text-cream transition hover:text-acid sm:flex"
                      >
                        View artist <ArrowUpRight className="size-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
                <div className="hidden text-right lg:block">
                  <p className="font-display text-6xl leading-none text-cream/90 italic">
                    24<span className="text-acid">/</span>7
                  </p>
                  <p className="mt-2 text-[10px] tracking-[0.2em] text-fog uppercase">
                    Always on
                  </p>
                </div>
              </div>
            </section>
          )}

          <section className="mt-10">
            <div className="mb-4 flex items-end justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
                  Trending this week
                </h2>
                <p className="mt-1 text-sm text-fog">
                  {genre === "All"
                    ? "What the open catalog is playing"
                    : `Best of ${genre}`}
                </p>
              </div>
              <Link
                href="/search"
                className="hidden items-center gap-1 text-xs font-medium text-fog transition hover:text-cream sm:flex"
              >
                Explore all <ArrowUpRight className="size-3.5" />
              </Link>
            </div>

            {isLoading ? (
              <GridSkeleton />
            ) : (
              <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                {(tracks ?? []).slice(0, 10).map((track, index) => (
                  <TrackCard
                    key={track.id}
                    track={track}
                    tracks={tracks ?? []}
                    index={index}
                  />
                ))}
              </div>
            )}
          </section>

          {quickPicks.length > 0 && (
            <section className="mt-12">
              <div className="mb-3 flex items-end justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
                    Quick picks
                  </h2>
                  <p className="mt-1 text-sm text-fog">
                    A few more full tracks worth your time
                  </p>
                </div>
              </div>
              <div className="rounded-card border border-line/60 bg-coal/40 p-2 sm:p-3">
                {quickPicks.map((track, index) => (
                  <TrackRow
                    key={track.id}
                    track={track}
                    tracks={tracks ?? []}
                    index={index + 6}
                  />
                ))}
              </div>
            </section>
          )}
        </>
      )}

      <footer className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-line/70 pt-6 text-xs text-fog">
        <p>Built for listening, not monetizing attention.</p>
        <p className="flex items-center gap-1.5">
          <Play className="size-3 fill-current text-acid" />
          Full-length streams only
        </p>
      </footer>
    </div>
  );
}

function FeaturedSkeleton() {
  return (
    <div className="mt-7 h-56 animate-pulse rounded-[2rem] border border-line/60 bg-surface sm:h-64" />
  );
}

function GridSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {Array.from({ length: 10 }).map((_, index) => (
        <div key={index}>
          <div className="aspect-square animate-pulse rounded-2xl bg-surface" />
          <div className="mt-3 h-3 w-3/4 animate-pulse rounded bg-surface" />
          <div className="mt-2 h-2.5 w-1/2 animate-pulse rounded bg-surface" />
        </div>
      ))}
    </div>
  );
}
