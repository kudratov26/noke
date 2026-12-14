import type { Lyrics, LyricsLine } from "@/lib/types";

const LRC_LINE = /\[(\d{1,3}):(\d{2})(?:[.:](\d{1,3}))?\](.*)/g;

export function parseLrc(text: string | null | undefined): LyricsLine[] | null {
  if (!text?.trim()) return null;
  const lines: LyricsLine[] = [];
  for (const raw of text.split(/\r?\n/)) {
    LRC_LINE.lastIndex = 0;
    let match: RegExpExecArray | null;
    let found = false;
    while ((match = LRC_LINE.exec(raw)) !== null) {
      found = true;
      const minutes = Number.parseInt(match[1], 10);
      const seconds = Number.parseInt(match[2], 10);
      const fraction = match[3] ?? "0";
      const millis = Number.parseInt(fraction.padEnd(3, "0").slice(0, 3), 10);
      const time = minutes * 60 + seconds + millis / 1000;
      lines.push({ time, text: match[4]?.trim() ?? "" });
    }
    if (!found) continue;
  }
  if (lines.length === 0) return null;
  return lines.sort((a, b) => a.time - b.time);
}

export function activeLineIndex(lines: LyricsLine[], time: number): number {
  let index = -1;
  for (let i = 0; i < lines.length; i += 1) {
    if (lines[i].time <= time) index = i;
    else break;
  }
  return index;
}

export interface LrclibResponse {
  syncedLyrics?: string | null;
  plainLyrics?: string | null;
  instrumental?: boolean | null;
}

export function toLyrics(data: LrclibResponse | null | undefined): Lyrics {
  const synced = parseLrc(data?.syncedLyrics);
  const plain = data?.plainLyrics?.trim() ? data.plainLyrics.trim() : null;
  return {
    synced,
    plain: plain && !synced ? plain : plain,
    instrumental: Boolean(data?.instrumental),
  };
}

export function cleanTrackTitle(title: string): string {
  return (
    title
      .replace(/\s*-\s*feat\..*$/i, "")
      .replace(/\s*\(feat\..*?\)/gi, "")
      .replace(/\s*\[.*?\]/g, "")
      .trim() || title.trim()
  );
}
