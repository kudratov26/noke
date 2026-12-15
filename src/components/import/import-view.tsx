"use client";

import { Check, Link2, ListMusic, Loader2, Search, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Artwork } from "@/components/artwork";
import { apiFetch } from "@/lib/api-client";
import { cn } from "@/lib/cn";
import { formatDuration } from "@/lib/format";
import { parseImportText } from "@/lib/import-match";
import { createPlaylist, addTrackToPlaylist } from "@/lib/library/db";
import type { ImportResult, Track } from "@/lib/types";

interface LinkInfo {
  source: "spotify" | "soundcloud" | "youtube";
  title: string;
  author: string;
  authorUrl?: string;
  thumbnail?: string;
  url: string;
}

const SOURCE_LABELS: Record<LinkInfo["source"], string> = {
  spotify: "Spotify",
  soundcloud: "SoundCloud",
  youtube: "YouTube",
};

const SAMPLE = `Nova - Aurora
LoFi Beats - Late Night Drive
Some Artist - That One Song`;

export function ImportView() {
  const router = useRouter();
  const [link, setLink] = useState("");
  const [linkInfo, setLinkInfo] = useState<LinkInfo | null>(null);
  const [linkError, setLinkError] = useState<string | null>(null);
  const [linkBusy, setLinkBusy] = useState(false);

  const [text, setText] = useState("");
  const [phase, setPhase] = useState<"idle" | "matching" | "done" | "error">("idle");
  const [result, setResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [chosen, setChosen] = useState<Record<string, string>>({});
  const [playlistName, setPlaylistName] = useState("");
  const [creating, setCreating] = useState(false);

  const parsedCount = useMemo(() => parseImportText(text).length, [text]);

  const onFetchLink = async () => {
    const value = link.trim();
    if (!value) return;
    setLinkBusy(true);
    setLinkError(null);
    setLinkInfo(null);
    try {
      const info = await apiFetch<LinkInfo>(
        `/api/import/link?url=${encodeURIComponent(value)}`,
      );
      setLinkInfo(info);
      if (!playlistName) setPlaylistName(info.title);
      // For a single YouTube video, seed the track list from its metadata so
      // it can be matched to a legal stream here. Audio stays on YouTube.
      if (info.source === "youtube" && !text) {
        setText(`${info.author} - ${info.title}`);
      }
    } catch (err) {
      setLinkError(err instanceof Error ? err.message : "Could not read that link.");
    } finally {
      setLinkBusy(false);
    }
  };

  const onMatch = async () => {
    const lines = parseImportText(text);
    if (lines.length === 0) return;
    setPhase("matching");
    setError(null);
    setResult(null);
    try {
      const data = await apiFetch<ImportResult>("/api/import/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      setResult(data);
      const initial: Record<string, string> = {};
      for (const candidate of data.matched) {
        if (candidate.match) initial[candidate.query] = candidate.match.id;
      }
      setChosen(initial);
      if (!playlistName) {
        setPlaylistName(linkInfo?.title ?? "Imported playlist");
      }
      setPhase("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Matching failed. Try again.");
      setPhase("error");
    }
  };

  const selectedTracks = useMemo<Track[]>(() => {
    if (!result) return [];
    const tracks: Track[] = [];
    const seen = new Set<string>();
    for (const candidate of result.matched) {
      const chosenId = chosen[candidate.query] ?? candidate.match?.id;
      const track =
        candidate.alternatives.find((item) => item.id === chosenId) ?? candidate.match;
      if (track && !seen.has(track.id)) {
        seen.add(track.id);
        tracks.push(track);
      }
    }
    return tracks;
  }, [result, chosen]);

  const onCreate = async () => {
    if (selectedTracks.length === 0) return;
    setCreating(true);
    try {
      const playlist = await createPlaylist(playlistName.trim() || "Imported playlist");
      if (!playlist) return;
      for (const track of selectedTracks) {
        await addTrackToPlaylist(playlist.id, track);
      }
      router.push(`/playlist/${playlist.id}`);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="pb-12">
      <header className="py-8 sm:py-10">
        <p className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.22em] text-fog uppercase">
          <span className="size-1.5 rounded-full bg-acid" />
          Import playlist
        </p>
        <h1 className="mt-4 max-w-3xl text-balance text-4xl font-medium tracking-[-0.045em] sm:text-5xl">
          Bring your list, <span className="font-display italic">keep your taste.</span>
        </h1>
        <p className="mt-4 max-w-xl text-sm leading-6 text-fog">
          Paste a Spotify, SoundCloud, or YouTube link for its title and channel, then
          paste the track list. Noke matches each line against open catalogs — it only
          ever reads metadata, never downloads or rehosts audio from other services.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <section className="rounded-card border border-line/70 bg-coal/50 p-5 sm:p-6">
          <h2 className="flex items-center gap-2 text-sm font-semibold tracking-tight">
            <Link2 className="size-4 text-acid" />1 · Link (optional)
          </h2>
          <div className="mt-4 flex gap-2">
            <input
              value={link}
              onChange={(event) => setLink(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") void onFetchLink();
              }}
              placeholder="https://www.youtube.com/watch?v=…"
              aria-label="Spotify, SoundCloud, or YouTube link"
              className="h-11 min-w-0 flex-1 rounded-xl border border-line bg-ink/60 px-3.5 text-sm outline-none transition placeholder:text-fog/60 focus:border-acid/70"
            />
            <button
              type="button"
              onClick={() => void onFetchLink()}
              disabled={linkBusy || !link.trim()}
              className="shrink-0 rounded-xl bg-cream px-4 text-sm font-semibold text-ink transition hover:bg-acid disabled:opacity-40"
            >
              {linkBusy ? <Loader2 className="size-4 animate-spin" /> : "Read link"}
            </button>
          </div>

          {linkError && (
            <p className="mt-3 rounded-xl border border-ember/30 bg-ember/10 px-3 py-2 text-xs text-ember">
              {linkError}
            </p>
          )}
          {linkInfo && (
            <div className="mt-3 flex items-start gap-3 rounded-xl border border-acid/25 bg-acid/[0.05] px-3.5 py-3">
              {linkInfo.thumbnail ? (
                // eslint-disable-next-line @next/next/no-img-element -- YouTube thumbnails are remote metadata.
                <img
                  src={linkInfo.thumbnail}
                  alt=""
                  className="h-12 w-20 shrink-0 rounded-lg object-cover"
                  loading="lazy"
                />
              ) : (
                <Sparkles className="mt-0.5 size-4 shrink-0 text-acid" />
              )}
              <div className="min-w-0 text-xs leading-5">
                <p className="font-medium text-cream">
                  {SOURCE_LABELS[linkInfo.source]} · {linkInfo.title}
                </p>
                <p className="text-fog">
                  {linkInfo.author ? `by ${linkInfo.author} · ` : ""}
                  {linkInfo.source === "youtube"
                    ? "metadata only — audio stays on YouTube. Seeded into the track list below for matching."
                    : "title imported — now paste the track list and match it."}
                </p>
              </div>
            </div>
          )}

          <h2 className="mt-7 flex items-center gap-2 text-sm font-semibold tracking-tight">
            <ListMusic className="size-4 text-acid" />2 · Track list
          </h2>
          <p className="mt-2 text-xs leading-5 text-fog">
            One track per line, as <span className="text-cream">Artist - Title</span> or{" "}
            <span className="text-cream">Title - Artist</span>. Optional duration:{" "}
            <span className="text-cream">… | 3:24</span>
          </p>
          <textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={9}
            aria-label="Track list to import"
            placeholder={SAMPLE}
            className="mt-3 w-full resize-y rounded-xl border border-line bg-ink/60 px-3.5 py-3 font-mono text-[13px] leading-6 outline-none transition placeholder:text-fog/50 focus:border-acid/70"
          />
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => void onMatch()}
              disabled={phase === "matching" || parsedCount === 0}
              className="inline-flex items-center gap-2 rounded-full bg-acid px-5 py-2.5 text-sm font-semibold text-ink transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {phase === "matching" ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Search className="size-4" />
              )}
              {phase === "matching"
                ? "Matching…"
                : `Match ${parsedCount || ""} tracks`.trim()}
            </button>
            {parsedCount > 0 && (
              <span className="text-xs text-fog">
                {parsedCount} unique {parsedCount === 1 ? "line" : "lines"}
              </span>
            )}
          </div>
          {phase === "error" && error && (
            <p className="mt-3 rounded-xl border border-ember/30 bg-ember/10 px-3 py-2 text-xs text-ember">
              {error}
            </p>
          )}
          <p className="mt-4 text-[11px] leading-5 text-fog/70">
            Platform note: Spotify, SoundCloud, and YouTube don&apos;t offer public
            playlist track lists without developer credentials, and YouTube audio
            can&apos;t be extracted or streamed here. Noke imports titles/channels and
            your pasted lines — metadata only, matched to legal full-track streams.
          </p>
        </section>

        <section
          className="min-h-[20rem] rounded-card border border-line/70 bg-coal/50 p-5 sm:p-6"
          aria-live="polite"
        >
          {phase === "matching" && (
            <div className="grid h-full place-items-center py-16 text-center">
              <div>
                <Loader2 className="mx-auto size-7 animate-spin text-acid" />
                <p className="mt-4 text-sm font-medium">
                  Matching against the open catalog…
                </p>
                <p className="mt-1 text-xs text-fog">
                  Scoring title, artist, and duration for each line.
                </p>
              </div>
            </div>
          )}

          {phase === "idle" && (
            <div className="grid h-full place-items-center py-16 text-center">
              <div>
                <ListMusic className="mx-auto size-7 text-fog" />
                <p className="mt-4 text-sm font-medium">No matches yet</p>
                <p className="mx-auto mt-1 max-w-xs text-xs leading-5 text-fog">
                  Paste your list and hit Match. You&apos;ll review every pairing before
                  anything is saved.
                </p>
              </div>
            </div>
          )}

          {phase === "done" && result && (
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-sm font-semibold tracking-tight">
                  {result.matched.length} matched · {result.unmatched.length} unmatched
                </h2>
                <span className="ml-auto text-xs text-fog">
                  {selectedTracks.length} selected
                </span>
              </div>

              <ul className="mt-4 space-y-3">
                {result.matched.map((candidate) => {
                  const chosenId = chosen[candidate.query] ?? candidate.match?.id;
                  const selected =
                    candidate.alternatives.find((item) => item.id === chosenId) ??
                    candidate.match;
                  return (
                    <li
                      key={candidate.query}
                      className="rounded-2xl border border-line/70 bg-ink/40 p-3.5"
                    >
                      <div className="flex items-center gap-2 text-xs text-fog">
                        <Check className="size-3.5 text-acid" />
                        <span className="truncate">{candidate.query}</span>
                        <span className="ml-auto shrink-0 rounded-full bg-acid/10 px-2 py-0.5 text-[10px] font-medium text-acid">
                          {Math.round(candidate.score * 100)}% match
                        </span>
                      </div>
                      {selected && (
                        <div className="mt-3 flex items-center gap-3">
                          <Artwork
                            artwork={selected.artwork}
                            alt=""
                            size="small"
                            className="size-10 shrink-0 rounded-lg"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium">
                              {selected.title}
                            </p>
                            <p className="truncate text-xs text-fog">
                              {selected.artist.name} · {formatDuration(selected.duration)}
                            </p>
                          </div>
                        </div>
                      )}
                      {candidate.alternatives.length > 1 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {candidate.alternatives.map((option) => {
                            const active = option.id === selected?.id;
                            return (
                              <button
                                key={option.id}
                                type="button"
                                aria-pressed={active}
                                onClick={() =>
                                  setChosen((current) => ({
                                    ...current,
                                    [candidate.query]: option.id,
                                  }))
                                }
                                className={cn(
                                  "max-w-full truncate rounded-full border px-2.5 py-1 text-[11px] transition",
                                  active
                                    ? "border-acid bg-acid text-ink"
                                    : "border-line text-fog hover:border-fog/50 hover:text-cream",
                                )}
                              >
                                {option.title}
                              </button>
                            );
                          })}
                          <button
                            type="button"
                            onClick={() =>
                              setChosen((current) => {
                                const next = { ...current };
                                delete next[candidate.query];
                                return next;
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1 text-[11px] text-fog transition hover:border-ember/50 hover:text-ember"
                          >
                            <X className="size-3" /> Skip
                          </button>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>

              {result.unmatched.length > 0 && (
                <div className="mt-5 rounded-2xl border border-line/70 bg-ink/40 p-3.5">
                  <p className="text-xs font-medium text-fog">
                    No confident match ({result.unmatched.length})
                  </p>
                  <ul className="mt-2 space-y-1">
                    {result.unmatched.map((line) => (
                      <li key={line} className="truncate text-xs text-fog/80">
                        {line}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-6 border-t border-line/70 pt-5">
                <label
                  htmlFor="import-playlist-name"
                  className="text-xs font-medium text-fog"
                >
                  Playlist name
                </label>
                <div className="mt-2 flex flex-wrap gap-2">
                  <input
                    id="import-playlist-name"
                    value={playlistName}
                    onChange={(event) => setPlaylistName(event.target.value)}
                    maxLength={80}
                    placeholder="Imported playlist"
                    className="h-11 min-w-0 flex-1 rounded-xl border border-line bg-ink/60 px-3.5 text-sm outline-none transition placeholder:text-fog/60 focus:border-acid/70"
                  />
                  <button
                    type="button"
                    onClick={() => void onCreate()}
                    disabled={creating || selectedTracks.length === 0}
                    className="inline-flex items-center gap-2 rounded-full bg-acid px-5 py-2.5 text-sm font-semibold text-ink transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {creating ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Check className="size-4" />
                    )}
                    Create playlist ({selectedTracks.length})
                  </button>
                </div>
                <p className="mt-3 text-[11px] text-fog/70">
                  Saved to your local library.{" "}
                  <Link
                    href="/library?tab=playlists"
                    className="text-acid hover:underline"
                  >
                    View library
                  </Link>
                </p>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
