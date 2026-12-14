"use client";

import { Loader2, MicVocal, RotateCcw } from "lucide-react";
import { useEffect, useRef } from "react";
import { useLyrics } from "@/hooks/use-lyrics";
import { cn } from "@/lib/cn";
import { activeLineIndex } from "@/lib/lyrics";
import type { Track } from "@/lib/types";
import { usePlayerStore } from "@/store/player";

export function LyricsPanel({ track }: { track: Track }) {
  const currentTime = usePlayerStore((state) => state.currentTime);
  const seek = usePlayerStore((state) => state.seek);
  const { data, isLoading, isError, refetch, isFetching } = useLyrics(track);
  const containerRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef<HTMLButtonElement>(null);

  const lines = data?.synced ?? null;
  const activeIndex = lines ? activeLineIndex(lines, currentTime) : -1;

  useEffect(() => {
    activeRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [activeIndex]);

  if (isLoading) {
    return (
      <div
        className="grid place-items-center py-16"
        role="status"
        aria-label="Loading lyrics"
      >
        <Loader2 className="size-6 animate-spin text-acid" />
        <p className="mt-3 text-xs text-fog">Finding lyrics…</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="py-10 text-center">
        <p className="text-sm font-medium">Lyrics are taking a break.</p>
        <p className="mx-auto mt-2 max-w-xs text-xs leading-5 text-fog">
          We couldn&apos;t reach the lyrics catalog. The music keeps playing either way.
        </p>
        <button
          type="button"
          onClick={() => void refetch()}
          className="mt-4 inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-xs font-medium transition hover:border-fog/50 hover:bg-surface"
        >
          <RotateCcw className={cn("size-3.5", isFetching && "animate-spin")} />
          Try again
        </button>
      </div>
    );
  }

  if (data?.instrumental) {
    return (
      <div className="py-12 text-center">
        <MicVocal className="mx-auto size-6 text-fog" />
        <p className="mt-3 text-sm font-medium">Instrumental track</p>
        <p className="mt-1 text-xs text-fog">No lyrics — just the music.</p>
      </div>
    );
  }

  if (lines && lines.length > 0) {
    return (
      <div>
        <p className="mb-3 text-[11px] tracking-wide text-fog uppercase">
          Synced lyrics · tap a line to jump
        </p>
        <div
          ref={containerRef}
          className="max-h-[26rem] space-y-1 overflow-y-auto pr-1"
          aria-label="Synced lyrics"
        >
          {lines.map((line, index) => {
            const active = index === activeIndex;
            return (
              <button
                key={`${line.time}-${index}`}
                ref={active ? activeRef : undefined}
                type="button"
                onClick={() => seek(line.time)}
                aria-current={active ? "true" : undefined}
                className={cn(
                  "block w-full rounded-lg px-3 py-1.5 text-left text-[15px] leading-relaxed transition",
                  active
                    ? "bg-acid/10 font-semibold text-acid"
                    : "text-cream/70 hover:bg-surface hover:text-cream",
                  index < activeIndex && "text-cream/40",
                )}
              >
                {line.text || "…"}
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-[10px] text-fog/60">
          Lyrics via LRCLIB · synced lines may drift slightly.
        </p>
      </div>
    );
  }

  if (data?.plain) {
    return (
      <div className="max-h-[26rem] space-y-3 overflow-y-auto pr-1" aria-label="Lyrics">
        {data.plain.split(/\n{2,}/).map((paragraph, index) => (
          <p key={index} className="text-sm leading-7 whitespace-pre-line text-cream/85">
            {paragraph}
          </p>
        ))}
        <p className="text-[10px] text-fog/60">Lyrics via LRCLIB.</p>
      </div>
    );
  }

  return (
    <div className="py-12 text-center">
      <MicVocal className="mx-auto size-6 text-fog" />
      <p className="mt-3 text-sm font-medium">No lyrics found</p>
      <p className="mx-auto mt-1 max-w-xs text-xs leading-5 text-fog">
        Nothing matched “{track.title}” by {track.artist.name} yet. Many open-catalog
        tracks are instrumentals or remixes without lyrics.
      </p>
    </div>
  );
}
