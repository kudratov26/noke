"use client";

import { ChevronLeft, ListMusic, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Artwork } from "@/components/artwork";
import { PlaylistFormDialog } from "@/components/library/playlist-form-dialog";
import { PlayAllButton, ShufflePlayButton } from "@/components/play-all-button";
import { EmptyState, PageLoading } from "@/components/states";
import { TrackRow } from "@/components/track-row";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useLocalPlaylist } from "@/hooks/use-library";
import { formatTotalDuration } from "@/lib/format";
import { deletePlaylist, removeTrackFromPlaylist } from "@/lib/library/db";

export function LocalPlaylistView({ id }: { id: string }) {
  const router = useRouter();
  const playlist = useLocalPlaylist(id);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  if (playlist === undefined) return <PageLoading label="Opening playlist…" />;
  if (playlist === null) {
    return (
      <div className="py-12">
        <EmptyState
          title="Playlist not found"
          body="This local playlist doesn't exist in this browser anymore. It may have been deleted or created on another device."
          action={
            <Link
              href="/library?tab=playlists"
              className="rounded-full bg-cream px-4 py-2 text-sm font-medium text-ink transition hover:bg-acid"
            >
              Back to library
            </Link>
          }
        />
      </div>
    );
  }

  const tracks = playlist.tracks;
  const totalDuration = tracks.reduce((sum, track) => sum + track.duration, 0);
  const artwork = tracks[0]?.artwork;

  return (
    <div className="pb-12">
      <Link
        href="/library?tab=playlists"
        className="mt-6 inline-flex items-center gap-1.5 text-xs text-fog transition hover:text-cream"
      >
        <ChevronLeft className="size-3.5" />
        Library
      </Link>

      <section className="relative mt-4 overflow-hidden rounded-[2rem] border border-line/70 bg-surface">
        <div className="absolute inset-0">
          {artwork && (
            <Artwork
              artwork={artwork}
              alt=""
              size="large"
              className="size-full scale-110 opacity-30 blur-2xl"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ink/30" />
        </div>
        <div className="relative flex flex-col gap-6 p-6 sm:flex-row sm:items-end sm:p-8 lg:p-10">
          {artwork ? (
            <Artwork
              artwork={artwork}
              alt={playlist.name}
              size="large"
              className="size-40 shrink-0 rounded-2xl border border-white/10 shadow-2xl sm:size-52 lg:size-60"
            />
          ) : (
            <div className="grid size-40 shrink-0 place-items-center rounded-2xl border border-line/70 bg-[radial-gradient(circle_at_30%_20%,#2c3020,#17171b_65%)] text-fog/50 shadow-2xl sm:size-52 lg:size-60">
              <ListMusic className="size-12" />
            </div>
          )}
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.2em] text-acid uppercase">
              <ListMusic className="size-3.5" />
              Local playlist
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
              {tracks.length} {tracks.length === 1 ? "track" : "tracks"}
              {totalDuration > 0 && ` · ${formatTotalDuration(totalDuration)}`}
              {" · Saved on this device"}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <PlayAllButton tracks={tracks} label="Play playlist" />
              <ShufflePlayButton tracks={tracks} />
              <button
                type="button"
                onClick={() => setEditOpen(true)}
                className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2.5 text-sm font-medium text-cream transition hover:border-fog/50 hover:bg-surface"
              >
                <Pencil className="size-4" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => setDeleteOpen(true)}
                className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium text-fog transition hover:bg-ember/10 hover:text-ember"
              >
                <Trash2 className="size-4" />
                Delete
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-10">
        <div className="mb-3 flex items-end justify-between gap-4">
          <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">Tracklist</h2>
          <span className="text-xs text-fog">
            {tracks.length} {tracks.length === 1 ? "track" : "tracks"}
          </span>
        </div>
        {tracks.length === 0 ? (
          <EmptyState
            title="This playlist is empty"
            body="Browse the catalog and use the playlist button on any track to add it here."
            action={
              <Link
                href="/search"
                className="rounded-full bg-cream px-4 py-2 text-sm font-medium text-ink transition hover:bg-acid"
              >
                Find tracks
              </Link>
            }
          />
        ) : (
          <div className="rounded-card border border-line/60 bg-coal/40 p-2 sm:p-3">
            {tracks.map((track, index) => (
              <TrackRow
                key={`${track.id}-${index}`}
                track={track}
                tracks={tracks}
                index={index}
                onRemove={() => void removeTrackFromPlaylist(playlist.id, track.id)}
              />
            ))}
          </div>
        )}
      </section>

      <PlaylistFormDialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        playlist={playlist}
      />
      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={async () => {
          await deletePlaylist(playlist.id);
          router.push("/library?tab=playlists");
        }}
        title={`Delete “${playlist.name}”?`}
        body="This removes the playlist from this browser. Individual tracks and your liked songs are not affected."
        confirmLabel="Delete playlist"
      />
    </div>
  );
}
