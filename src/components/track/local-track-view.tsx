"use client";

import { ChevronLeft, FileAudio } from "lucide-react";
import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { AddToQueueButton } from "@/components/add-to-queue-button";
import { AddToPlaylistButton } from "@/components/library/add-to-playlist-button";
import { LikeButton } from "@/components/library/like-button";
import { PlayButton } from "@/components/play-button";
import { EmptyState, PageLoading } from "@/components/states";
import { formatDuration } from "@/lib/format";
import { getLocalFile } from "@/lib/library/local-files";

export function LocalTrackView({ id }: { id: string }) {
  const record = useLiveQuery(() => getLocalFile(id), [id]);

  if (record === undefined) return <PageLoading label="Opening local file…" />;
  if (!record) {
    return (
      <EmptyState
        title="Local file not found"
        body="This file isn't stored in this browser anymore. It may have been removed from Your files."
        action={
          <Link
            href="/library?tab=files"
            className="rounded-full bg-cream px-4 py-2 text-sm font-medium text-ink transition hover:bg-acid"
          >
            Back to your files
          </Link>
        }
      />
    );
  }

  const { track } = record;
  const sizeMb = (record.size / (1024 * 1024)).toFixed(1);

  return (
    <div className="pb-12">
      <Link
        href="/library?tab=files"
        className="mt-6 inline-flex items-center gap-1.5 text-xs text-fog transition hover:text-cream"
      >
        <ChevronLeft className="size-3.5" />
        Your files
      </Link>

      <section className="relative mt-4 overflow-hidden rounded-[2rem] border border-line/70 bg-surface p-6 sm:p-8 lg:p-10">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <div className="grid size-40 shrink-0 place-items-center rounded-2xl border border-white/10 bg-[radial-gradient(circle_at_30%_20%,#2c3020,#17171b_65%)] text-fog/60 shadow-2xl sm:size-52">
            <FileAudio className="size-14" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-semibold tracking-[0.2em] text-acid uppercase">
              Local file
            </p>
            <h1 className="mt-2 line-clamp-3 text-4xl font-medium tracking-[-0.045em] sm:text-5xl">
              {track.title}
            </h1>
            <p className="mt-2 text-sm text-fog">{track.artist.name}</p>
            <p className="mt-4 text-xs text-fog">
              {formatDuration(track.duration)} · {sizeMb} MB · stored on this device
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <PlayButton tracks={[track]} index={0} size="lg" />
              <LikeButton track={track} showLabel />
              <AddToQueueButton track={track} />
              <AddToPlaylistButton track={track} variant="labeled" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
