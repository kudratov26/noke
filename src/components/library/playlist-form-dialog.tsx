"use client";

import { useState, type FormEvent } from "react";
import { DialogShell } from "@/components/ui/dialog";
import { createPlaylist, updatePlaylist } from "@/lib/library/db";
import type { LocalPlaylist } from "@/lib/library/types";

export function PlaylistFormDialog({
  open,
  onClose,
  playlist,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  playlist?: LocalPlaylist | null;
  onSaved?: (playlist: LocalPlaylist) => void;
}) {
  const editing = Boolean(playlist);

  return (
    <DialogShell
      open={open}
      onClose={onClose}
      title={editing ? "Edit playlist" : "New playlist"}
      description={
        editing
          ? "Update the name or description. Your tracks stay untouched."
          : "Create a playlist for your own listening. It stays in this browser."
      }
    >
      <PlaylistForm playlist={playlist} onClose={onClose} onSaved={onSaved} />
    </DialogShell>
  );
}

function PlaylistForm({
  playlist,
  onClose,
  onSaved,
}: {
  playlist?: LocalPlaylist | null;
  onClose: () => void;
  onSaved?: (playlist: LocalPlaylist) => void;
}) {
  const [name, setName] = useState(playlist?.name ?? "");
  const [description, setDescription] = useState(playlist?.description ?? "");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    setBusy(true);
    setError(null);
    try {
      if (playlist) {
        await updatePlaylist(playlist.id, { name: trimmed, description });
        onSaved?.({
          ...playlist,
          name: trimmed,
          description: description.trim() || undefined,
          updatedAt: Date.now(),
        });
      } else {
        const created = await createPlaylist(trimmed, description);
        if (!created) {
          setError("Local storage is unavailable in this browser.");
          return;
        }
        onSaved?.(created);
      }
      onClose();
    } catch {
      setError("Could not save that playlist. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label htmlFor="playlist-name" className="text-xs font-medium text-fog">
          Name
        </label>
        <input
          id="playlist-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={80}
          autoFocus
          required
          placeholder="Late night drives"
          className="mt-1.5 h-11 w-full rounded-xl border border-line bg-ink/60 px-3.5 text-sm outline-none transition placeholder:text-fog/60 focus:border-acid/70"
        />
      </div>
      <div>
        <label htmlFor="playlist-description" className="text-xs font-medium text-fog">
          Description <span className="font-normal text-fog/60">(optional)</span>
        </label>
        <textarea
          id="playlist-description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          maxLength={300}
          rows={3}
          placeholder="What is this playlist for?"
          className="mt-1.5 w-full resize-none rounded-xl border border-line bg-ink/60 px-3.5 py-3 text-sm outline-none transition placeholder:text-fog/60 focus:border-acid/70"
        />
      </div>

      {error && (
        <p className="rounded-xl border border-ember/30 bg-ember/10 px-3 py-2 text-xs text-ember">
          {error}
        </p>
      )}

      <div className="flex items-center justify-end gap-2 border-t border-line/70 pt-4">
        <button
          type="button"
          onClick={onClose}
          className="rounded-full px-4 py-2.5 text-sm text-fog transition hover:text-cream"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={busy || !name.trim()}
          className="rounded-full bg-acid px-5 py-2.5 text-sm font-semibold text-ink transition hover:brightness-110 disabled:opacity-40"
        >
          {busy ? "Saving…" : playlist ? "Save changes" : "Create playlist"}
        </button>
      </div>
    </form>
  );
}
