"use client";

import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  RefreshCw,
  Scale,
  Search,
  X,
} from "lucide-react";
import { useState } from "react";
import { CcTrackCard } from "@/components/cc/cc-track-card";
import { EmptyState, PageError } from "@/components/states";
import { useCcSearch } from "@/hooks/use-catalog";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { cn } from "@/lib/cn";
import { formatCount } from "@/lib/format";

const suggestions = ["lofi", "jazz", "electronic", "ambient", "piano", "rock"];

export function CcView() {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const debouncedQuery = useDebouncedValue(query, 400);
  const { data, isLoading, isError, refetch, isFetching } = useCcSearch(
    debouncedQuery,
    page,
  );

  const tracks = data?.tracks ?? [];
  const resultCount = data?.resultCount ?? 0;
  const pageCount = data?.pageCount ?? 1;

  const onQueryChange = (value: string) => {
    setQuery(value);
    setPage(1);
  };

  return (
    <div className="pb-12">
      <header className="py-8 sm:py-10">
        <p className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.22em] text-fog uppercase">
          <span className="size-1.5 rounded-full bg-acid" />
          Creative Commons
        </p>
        <h1 className="mt-4 max-w-3xl text-balance text-4xl font-medium tracking-[-0.045em] sm:text-5xl">
          Free to share, <span className="font-display italic">free to play.</span>
        </h1>
        <p className="mt-4 max-w-xl text-sm leading-6 text-fog">
          Full-length tracks shared under Creative Commons licenses, via Openverse. Every
          track shows its license — artists keep their rights, you keep listening.
        </p>

        <form
          onSubmit={(event) => event.preventDefault()}
          className="relative mt-7 max-w-2xl"
          role="search"
        >
          <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-fog" />
          <input
            type="search"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Search CC music — try “jazz” or “ambient”…"
            aria-label="Search Creative Commons music"
            className="h-14 w-full rounded-full border border-line bg-coal/70 pr-12 pl-12 text-base text-cream outline-none transition placeholder:text-fog/70 focus:border-acid/70 focus:bg-surface"
          />
          {query && (
            <button
              type="button"
              onClick={() => onQueryChange("")}
              className="absolute top-1/2 right-3 grid size-9 -translate-y-1/2 place-items-center rounded-full text-fog transition hover:bg-surface hover:text-cream"
              aria-label="Clear search"
            >
              <X className="size-4" />
            </button>
          )}
        </form>

        {!query && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-xs text-fog">Try</span>
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => onQueryChange(suggestion)}
                className="rounded-full border border-line bg-coal/40 px-3 py-1.5 text-xs text-fog transition hover:border-fog/40 hover:text-cream"
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}
      </header>

      {isError ? (
        <PageError
          title="The CC catalog is unavailable."
          body="Openverse didn't answer just now. Audius and your library still work."
          onRetry={() => void refetch()}
        />
      ) : isLoading ? (
        <div
          className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
          role="status"
          aria-label="Loading Creative Commons tracks"
        >
          {Array.from({ length: 10 }).map((_, index) => (
            <div key={index}>
              <div className="aspect-square animate-pulse rounded-2xl bg-surface" />
              <div className="mt-3 h-3 w-3/4 animate-pulse rounded bg-surface" />
              <div className="mt-2 h-2.5 w-1/2 animate-pulse rounded bg-surface" />
            </div>
          ))}
        </div>
      ) : tracks.length === 0 ? (
        <EmptyState
          title={
            debouncedQuery
              ? `No CC matches for “${debouncedQuery.trim()}”`
              : "Nothing here yet"
          }
          body="Try a broader term like “jazz”, “piano”, or “ambient”. CC catalogs skew toward loops and independent artists."
          action={
            debouncedQuery ? (
              <button
                type="button"
                onClick={() => onQueryChange("")}
                className="rounded-full bg-cream px-4 py-2 text-sm font-medium text-ink transition hover:bg-acid"
              >
                Clear search
              </button>
            ) : undefined
          }
        />
      ) : (
        <section>
          <div className="mb-4 flex items-center justify-between gap-4">
            <p className="text-xs text-fog" aria-live="polite">
              {formatCount(resultCount)} tracks
              {debouncedQuery && (
                <>
                  {" "}
                  for <span className="text-cream">“{debouncedQuery.trim()}”</span>
                </>
              )}
              {isFetching && " · updating…"}
            </p>
            <span className="hidden items-center gap-1.5 text-[11px] text-fog sm:flex">
              <Scale className="size-3.5 text-acid" />
              Licensed by their creators
            </span>
          </div>

          <div
            className={cn(
              "grid grid-cols-2 gap-x-4 gap-y-7 transition sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5",
              isFetching && "opacity-60",
            )}
          >
            {tracks.map((track, index) => (
              <CcTrackCard key={track.id} track={track} tracks={tracks} index={index} />
            ))}
          </div>

          {pageCount > 1 && (
            <div className="mt-10 flex items-center justify-center gap-3">
              <button
                type="button"
                disabled={page <= 1 || isFetching}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                className="inline-flex items-center gap-1 rounded-full border border-line px-4 py-2 text-sm text-fog transition hover:border-fog/50 hover:text-cream disabled:opacity-40"
              >
                <ChevronLeft className="size-4" /> Prev
              </button>
              <span className="text-xs text-fog tabular-nums">
                Page {page} of {formatCount(pageCount)}
              </span>
              <button
                type="button"
                disabled={page >= pageCount || isFetching}
                onClick={() => setPage((current) => Math.min(pageCount, current + 1))}
                className="inline-flex items-center gap-1 rounded-full border border-line px-4 py-2 text-sm text-fog transition hover:border-fog/50 hover:text-cream disabled:opacity-40"
              >
                Next <ChevronRight className="size-4" />
              </button>
            </div>
          )}
        </section>
      )}

      <footer className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-line/70 pt-6 text-xs text-fog">
        <p className="flex items-center gap-1.5">
          <Scale className="size-3.5 text-acid" />
          Tracks remain under their creators&apos; Creative Commons licenses.
        </p>
        <p className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => void refetch()}
            className="inline-flex items-center gap-1.5 transition hover:text-cream"
          >
            <RefreshCw className={cn("size-3.5", isFetching && "animate-spin")} />
            Refresh
          </button>
          <a
            href={tracks[0]?.permalink ?? "https://openverse.org"}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 transition hover:text-cream"
          >
            Via Openverse <ExternalLink className="size-3" />
          </a>
        </p>
      </footer>
    </div>
  );
}
