"use client";

import { Check, ListMusic, ListPlus, Plus } from "lucide-react";
import { useState, type FormEvent } from "react";
import { DialogShell } from "@/components/ui/dialog";
import { useLocalPlaylists } from "@/hooks/use-library";
import { cn } from "@/lib/cn";
import {
  addTrackToPlaylist,
  createPlaylist,
  removeTrackFromPlaylist,
} from "@/lib/library/db";
import { formatCount } from "@/lib/format";
import type { Track } from "@/lib/types";

export function AddToPlaylistButton({
  track,
  variant = "icon",
  className,
}: {
  track: Track;
  variant?: "icon" | "labeled";
  className?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          setOpen(true);
        }}
        aria-label={
          variant === "labeled" ? "Add to playlist" : `Add ${track.title} to a playlist`
        }
        title="Add to playlist"
        className={cn(
          "inline-flex shrink-0 items-center justify-center gap-2 rounded-full text-fog transition hover:text-cream",
          variant === "labeled"
            ? "border border-line px-4 py-2.5 text-sm font-medium hover:border-fog/50 hover:bg-surface"
            : "size-8",
          className,
        )}
      >
        <ListPlus className="size-4" />
        {variant === "labeled" && "Add to playlist"}
      </button>
      <PlaylistPickerDialog open={open} onClose={() => setOpen(false)} track={track} />
    </>
  );
}

function PlaylistPickerDialog({
  track,
  open,
  onClose,
}: {
  track: Track;
  open: boolean;
  onClose: () => void;
}) {
  const playlists = useLocalPlaylists();
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onToggle = async (playlistId: string, added: boolean) => {
    setBusyId(playlistId);
    setError(null);
    try {
      if (added) {
        await removeTrackFromPlaylist(playlistId, track.id);
      } else {
        await addTrackToPlaylist(playlistId, track);
      }
    } catch {
      setError("Could not update that playlist. Try again.");
    } finally {
      setBusyId(null);
    }
  };

  const onCreate = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    setError(null);
    try {
      const playlist = await createPlaylist(trimmed);
      if (!playlist) {
        setError("Local storage is unavailable in this browser.");
        return;
      }
      await addTrackToPlaylist(playlist.id, track);
      setName("");
      setCreating(false);
    } catch {
      setError("Could not create that playlist. Try again.");
    }
  };

  return (
    <DialogShell
      open={open}
      onClose={() => {
        setCreating(false);
        setName("");
        setError(null);
        onClose();
      }}
      title="Add to playlist"
      description={`Choose where “${track.title}” should go. Playlists stay on this device.`}
    >
      {error && (
        <p className="mb-4 rounded-xl border border-ember/30 bg-ember/10 px-3 py-2 text-xs text-ember">
          {error}
        </p>
      )}

      {!playlists || playlists.length === 0 ? (
        <p className="rounded-xl border border-line/70 bg-surface/50 px-4 py-5 text-sm leading-6 text-fog">
          No playlists yet. Create your first one below and this track will be added
          automatically.
        </p>
      ) : (
        <ul className="space-y-1">
          {playlists.map((playlist) => {
            const added = playlist.tracks.some((item) => item.id === track.id);
            return (
              <li key={playlist.id}>
                <button
                  type="button"
                  disabled={busyId === playlist.id}
                  onClick={() => void onToggle(playlist.id, added)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left transition hover:bg-surface disabled:opacity-60",
                    added && "bg-surface/70",
                  )}
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-ink/60 text-fog">
                    <ListMusic className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">
                      {playlist.name}
                    </span>
                    <span className="block text-[11px] text-fog">
                      {formatCount(playlist.tracks.length)} tracks
                    </span>
                  </span>
                  <span
                    className={cn(
                      "grid size-7 shrink-0 place-items-center rounded-full border transition",
                      added ? "border-acid bg-acid text-ink" : "border-line text-fog",
                    )}
                    aria-hidden
                  >
                    {added ? (
                      <Check className="size-3.5" />
                    ) : (
                      <Plus className="size-3.5" />
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <div className="mt-5 border-t border-line/70 pt-4">
        {creating ? (
          <form onSubmit={onCreate} className="space-y-3">
            <label
              className="block text-xs font-medium text-fog"
              htmlFor="new-playlist-name"
            >
              New playlist name
            </label>
            <input
              id="new-playlist-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={80}
              autoFocus
              placeholder="Late night drives"
              className="h-11 w-full rounded-xl border border-line bg-ink/60 px-3.5 text-sm outline-none transition placeholder:text-fog/60 focus:border-acid/70"
            />
            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={!name.trim()}
                className="rounded-full bg-acid px-4 py-2 text-sm font-semibold text-ink transition hover:brightness-110 disabled:opacity-40"
              >
                Create and add
              </button>
              <button
                type="button"
                onClick={() => {
                  setCreating(false);
                  setName("");
                }}
                className="rounded-full px-3 py-2 text-sm text-fog transition hover:text-cream"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setCreating(true)}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-line px-4 py-3 text-sm font-medium text-fog transition hover:border-fog/40 hover:text-cream"
          >
            <Plus className="size-4" />
            New playlist
          </button>
        )}
      </div>
    </DialogShell>
  );
}
