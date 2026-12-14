"use client";

import { FileAudio, Loader2, Play, Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useLocalFiles } from "@/hooks/use-library";
import { cn } from "@/lib/cn";
import { formatDuration } from "@/lib/format";
import {
  addLocalFile,
  removeLocalFile,
  setLocalFileDuration,
} from "@/lib/library/local-files";
import type { LocalFileRecord } from "@/lib/library/types";
import type { Track } from "@/lib/types";
import { usePlayerStore } from "@/store/player";

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

async function probeDuration(file: Blob): Promise<number> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const audio = document.createElement("audio");
    const finish = (value: number) => {
      URL.revokeObjectURL(url);
      resolve(value);
    };
    const timeout = window.setTimeout(() => finish(0), 4000);
    audio.addEventListener("loadedmetadata", () => {
      window.clearTimeout(timeout);
      finish(Number.isFinite(audio.duration) ? audio.duration : 0);
    });
    audio.addEventListener("error", () => {
      window.clearTimeout(timeout);
      finish(0);
    });
    audio.preload = "metadata";
    audio.src = url;
  });
}

export function LocalFilesView() {
  const files = useLocalFiles();
  const playQueue = usePlayerStore((state) => state.playQueue);
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<LocalFileRecord | null>(null);

  const tracks: Track[] = (files ?? []).map((record) => record.track);
  const totalSize = (files ?? []).reduce((sum, record) => sum + record.size, 0);

  const onFiles = async (list: FileList | File[]) => {
    const audioFiles = Array.from(list).filter(
      (file) =>
        file.type.startsWith("audio/") ||
        /\.(mp3|wav|ogg|m4a|flac|opus)$/i.test(file.name),
    );
    if (audioFiles.length === 0) {
      setError(
        "Those files don't look like audio. Try MP3, WAV, OGG, M4A, FLAC, or Opus.",
      );
      return;
    }
    setError(null);
    setAdding(true);
    try {
      for (const file of audioFiles) {
        const track = await addLocalFile(file, file.name);
        if (track) {
          const duration = await probeDuration(file);
          if (duration > 0) await setLocalFileDuration(track.id, duration);
        }
      }
    } catch {
      setError("Could not save those files. This browser may be out of storage.");
    } finally {
      setAdding(false);
    }
  };

  return (
    <section>
      <div
        role="button"
        tabIndex={0}
        aria-label="Add local audio files"
        onClick={() => inputRef.current?.click()}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          void onFiles(event.dataTransfer.files);
        }}
        className={cn(
          "cursor-pointer rounded-card border border-dashed p-8 text-center transition",
          dragging
            ? "border-acid bg-acid/[0.06]"
            : "border-line bg-coal/40 hover:border-fog/40",
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept="audio/*,.mp3,.wav,.ogg,.m4a,.flac,.opus"
          multiple
          className="hidden"
          onChange={(event) => {
            if (event.target.files) void onFiles(event.target.files);
            event.target.value = "";
          }}
        />
        {adding ? (
          <Loader2 className="mx-auto size-7 animate-spin text-acid" />
        ) : (
          <Upload className="mx-auto size-7 text-acid" />
        )}
        <p className="mt-3 text-sm font-semibold">Drop your audio files here</p>
        <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-fog">
          Or click to choose. Files stay in this browser&apos;s storage and play in the
          same queue as catalog tracks — nothing is uploaded anywhere.
        </p>
      </div>

      {error && (
        <p className="mt-4 rounded-xl border border-ember/30 bg-ember/10 px-3 py-2 text-xs text-ember">
          {error}
        </p>
      )}

      {files === undefined ? (
        <div
          className="mt-6 space-y-2 rounded-card border border-line/60 bg-coal/40 p-4"
          role="status"
          aria-label="Loading local files"
        >
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="flex items-center gap-3 py-2">
              <div className="size-11 animate-pulse rounded-lg bg-surface" />
              <div className="flex-1">
                <div className="h-3 w-1/3 animate-pulse rounded bg-surface" />
                <div className="mt-2 h-2.5 w-1/5 animate-pulse rounded bg-surface" />
              </div>
            </div>
          ))}
        </div>
      ) : files.length === 0 ? (
        <p className="mt-6 text-center text-sm text-fog">
          No local files yet. Your music files will show up here.
        </p>
      ) : (
        <>
          <p className="mt-6 text-xs text-fog">
            {files.length} {files.length === 1 ? "file" : "files"} ·{" "}
            {formatBytes(totalSize)} stored on this device
          </p>
          <ul className="mt-3 divide-y divide-line/60 rounded-card border border-line/60 bg-coal/40 px-2 py-1 sm:px-3">
            {files.map((record, index) => (
              <li key={record.id} className="flex items-center gap-3 py-3">
                <button
                  type="button"
                  onClick={() => playQueue(tracks, index)}
                  aria-label={`Play ${record.track.title}`}
                  className="grid size-10 shrink-0 place-items-center rounded-full bg-cream text-ink transition hover:scale-105 hover:bg-acid"
                >
                  <Play className="ml-0.5 size-4 fill-current" />
                </button>
                <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-surface text-fog">
                  <FileAudio className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">
                    {record.track.title}
                  </span>
                  <span className="block truncate text-xs text-fog">
                    {record.track.artist.name} · {formatBytes(record.size)}
                  </span>
                </span>
                <span className="text-xs text-fog tabular-nums">
                  {formatDuration(record.track.duration)}
                </span>
                <button
                  type="button"
                  onClick={() => setPendingDelete(record)}
                  aria-label={`Remove ${record.track.title}`}
                  className="grid size-8 shrink-0 place-items-center rounded-full text-fog transition hover:bg-ember/10 hover:text-ember"
                >
                  <Trash2 className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        onClose={() => setPendingDelete(null)}
        onConfirm={async () => {
          if (pendingDelete) await removeLocalFile(pendingDelete.id);
          setPendingDelete(null);
        }}
        title="Remove this file?"
        body="The copy stored in this browser will be deleted. Your original file on your disk is not affected."
        confirmLabel="Remove file"
      />
    </section>
  );
}
