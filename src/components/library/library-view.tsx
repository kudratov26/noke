"use client";

import { Clock3, FolderOpen, Heart, ListMusic, Plus, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { LocalFilesView } from "@/components/library/local-files-view";
import { LocalPlaylistCard } from "@/components/library/local-playlist-card";
import { PlaylistFormDialog } from "@/components/library/playlist-form-dialog";
import { PlayAllButton, ShufflePlayButton } from "@/components/play-all-button";
import { EmptyState } from "@/components/states";
import { TrackRow } from "@/components/track-row";
import {
  useLikedTracks,
  useLocalPlaylists,
  useRecentlyPlayed,
} from "@/hooks/use-library";
import { cn } from "@/lib/cn";
import { formatTotalDuration } from "@/lib/format";
import type { LocalPlaylist } from "@/lib/library/types";
import type { Track } from "@/lib/types";

const tabs = [
  { id: "favorites", label: "Liked songs", icon: Heart },
  { id: "playlists", label: "Playlists", icon: ListMusic },
  { id: "recent", label: "Recent", icon: Clock3 },
  { id: "files", label: "Your files", icon: FolderOpen },
] as const;

type TabId = (typeof tabs)[number]["id"];

function resolveTab(value: string | null): TabId {
  return tabs.some((tab) => tab.id === value) ? (value as TabId) : "favorites";
}

export function LibraryView() {
  const searchParams = useSearchParams();
  const tab = resolveTab(searchParams.get("tab"));
  const router = useRouter();
  const liked = useLikedTracks();
  const playlists = useLocalPlaylists();
  const recentRows = useRecentlyPlayed();
  const [createOpen, setCreateOpen] = useState(false);

  const recentTracks = recentRows?.map((row) => row.track);
  const counts: Partial<Record<TabId, number | undefined>> = {
    favorites: liked?.length,
    playlists: playlists?.length,
    recent: recentRows?.length,
  };

  return (
    <div className="pb-12">
      <header className="py-8 sm:py-10">
        <p className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.22em] text-fog uppercase">
          <span className="size-1.5 rounded-full bg-acid" />
          Library
        </p>
        <h1 className="mt-4 max-w-3xl text-balance text-4xl font-medium tracking-[-0.045em] sm:text-5xl">
          Saved on <span className="font-display italic">this device.</span>
        </h1>
        <p className="mt-4 max-w-xl text-sm leading-6 text-fog">
          Your liked songs, playlists, and listening history live in this browser. No
          account, no cloud, no tracking.
        </p>
        <span className="mt-5 inline-flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-[11px] text-fog">
          <ShieldCheck className="size-3.5 text-acid" />
          Local-first · stored privately in IndexedDB
        </span>
      </header>

      <div
        className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto border-b border-line/70 px-4 sm:-mx-6 sm:px-6"
        role="tablist"
        aria-label="Library sections"
      >
        {tabs.map(({ id, label, icon: Icon }) => {
          const active = tab === id;
          const count = counts[id];
          return (
            <Link
              key={id}
              href={id === "favorites" ? "/library" : `/library?tab=${id}`}
              role="tab"
              aria-selected={active}
              className={cn(
                "-mb-px inline-flex shrink-0 items-center gap-2 border-b-2 px-3 py-3 text-sm font-medium transition",
                active
                  ? "border-acid text-cream"
                  : "border-transparent text-fog hover:text-cream",
              )}
            >
              <Icon className="size-4" />
              {label}
              {typeof count === "number" && (
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[10px] tabular-nums",
                    active ? "bg-acid text-ink" : "bg-surface text-fog",
                  )}
                >
                  {count}
                </span>
              )}
            </Link>
          );
        })}
      </div>

      <div className="mt-8">
        {tab === "favorites" && <FavoritesSection tracks={liked} />}
        {tab === "playlists" && (
          <PlaylistsSection playlists={playlists} onCreate={() => setCreateOpen(true)} />
        )}
        {tab === "recent" && <RecentSection tracks={recentTracks} />}
        {tab === "files" && <LocalFilesView />}
      </div>

      <PlaylistFormDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onSaved={(playlist) => router.push(`/playlist/${playlist.id}`)}
      />
    </div>
  );
}

function FavoritesSection({ tracks }: { tracks: Track[] | undefined }) {
  if (tracks === undefined) return <ListSkeleton />;
  if (tracks.length === 0) {
    return (
      <EmptyState
        title="No liked songs yet"
        body="Tap the heart on any track and it will show up here, ready whenever you come back."
        action={
          <Link
            href="/search"
            className="rounded-full bg-cream px-4 py-2 text-sm font-medium text-ink transition hover:bg-acid"
          >
            Find something to like
          </Link>
        }
      />
    );
  }

  const totalDuration = tracks.reduce((sum, track) => sum + track.duration, 0);

  return (
    <section>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <PlayAllButton tracks={tracks} label="Play liked songs" />
        <ShufflePlayButton tracks={tracks} />
        <span className="text-xs text-fog">
          {tracks.length} {tracks.length === 1 ? "track" : "tracks"}
          {totalDuration > 0 && ` · ${formatTotalDuration(totalDuration)}`}
        </span>
      </div>
      <div className="rounded-card border border-line/60 bg-coal/40 p-2 sm:p-3">
        {tracks.map((track, index) => (
          <TrackRow key={track.id} track={track} tracks={tracks} index={index} />
        ))}
      </div>
    </section>
  );
}

function PlaylistsSection({
  playlists,
  onCreate,
}: {
  playlists: LocalPlaylist[] | undefined;
  onCreate: () => void;
}) {
  if (playlists === undefined) return <GridSkeleton />;

  return (
    <section>
      {playlists.length === 0 ? (
        <EmptyState
          title="No playlists yet"
          body="Build a playlist for a mood, a commute, or a late-night session. Everything stays on this device."
          action={
            <button
              type="button"
              onClick={onCreate}
              className="inline-flex items-center gap-2 rounded-full bg-acid px-4 py-2.5 text-sm font-semibold text-ink transition hover:brightness-110"
            >
              <Plus className="size-4" />
              New playlist
            </button>
          }
        />
      ) : (
        <>
          <div className="mb-4 flex items-center justify-between gap-4">
            <p className="text-xs text-fog">
              {playlists.length} {playlists.length === 1 ? "playlist" : "playlists"}
            </p>
            <button
              type="button"
              onClick={onCreate}
              className="inline-flex items-center gap-2 rounded-full bg-acid px-4 py-2.5 text-sm font-semibold text-ink transition hover:brightness-110"
            >
              <Plus className="size-4" />
              New playlist
            </button>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {playlists.map((playlist) => (
              <LocalPlaylistCard key={playlist.id} playlist={playlist} />
            ))}
          </div>
        </>
      )}
    </section>
  );
}

function RecentSection({ tracks }: { tracks: Track[] | undefined }) {
  if (tracks === undefined) return <ListSkeleton />;
  if (tracks.length === 0) {
    return (
      <EmptyState
        title="Nothing played yet"
        body="Tracks you listen to will appear here for quick access. History is stored only on this device."
        action={
          <Link
            href="/"
            className="rounded-full bg-cream px-4 py-2 text-sm font-medium text-ink transition hover:bg-acid"
          >
            Explore trending
          </Link>
        }
      />
    );
  }

  return (
    <section>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <PlayAllButton tracks={tracks} label="Play recent" />
        <ShufflePlayButton tracks={tracks} />
        <span className="text-xs text-fog">Last {tracks.length} played</span>
      </div>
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
    </section>
  );
}

function ListSkeleton() {
  return (
    <div
      className="space-y-2 rounded-card border border-line/60 bg-coal/40 p-4"
      role="status"
      aria-label="Loading library"
    >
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
  );
}

function GridSkeleton() {
  return (
    <div
      className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
      role="status"
      aria-label="Loading playlists"
    >
      {Array.from({ length: 5 }).map((_, index) => (
        <div key={index}>
          <div className="aspect-square animate-pulse rounded-2xl bg-surface" />
          <div className="mt-3 h-3 w-2/3 animate-pulse rounded bg-surface" />
          <div className="mt-2 h-2.5 w-1/2 animate-pulse rounded bg-surface" />
        </div>
      ))}
    </div>
  );
}
