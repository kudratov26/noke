# Noke

Full-length music streaming without ads — built on open and licensed catalogs.

Noke is a local-first, installable web music player: a responsive PWA with a
global playback queue, synced lyrics, a private on-device library, playlist
import, Creative Commons streaming, and local-file playback. No ad SDKs, no
third-party trackers, no accounts, and no rehosting of copyrighted audio.

## Features

- **Full tracks, no previews** — Audius' open catalog streamed end-to-end
  through a same-origin range proxy, plus Creative Commons music via
  Openverse, plus your own local audio files.
- **Playback engine** — queue, shuffle, repeat (off/all/one), seek, volume,
  Media Session controls, keyboard shortcuts
  (`Space`, `←/→` seek, `Shift+←/→` prev/next, `M` mute, `S` shuffle, `R` repeat).
- **Local-first library** — liked songs, playlists, and listening history in
  IndexedDB (Dexie). Nothing leaves the browser.
- **Your files** — drag-and-drop audio files stored locally and played in the
  same queue.
- **Playlist import** — paste a Spotify/SoundCloud/YouTube link (title, channel,
  and thumbnail via oEmbed, metadata only) and a track list; Noke matches each
  line to legal streams. YouTube audio itself is never fetched or streamed.
- **Synced lyrics** — from LRCLIB, highlighted in time with playback.
- **PWA** — installable, offline shell and fallback page; audio and API
  responses are never cached by the service worker.

## Music sources (and what Noke deliberately does not do)

| Source         | How                                                                                |
| -------------- | ---------------------------------------------------------------------------------- |
| Audius         | Official API (`api.audius.co`); server-side range proxy, no signed URLs exposed    |
| Openverse (CC) | Public CC catalog; streams resolved server-side by id, license + attribution shown |
| Local files    | Your files, stored only in your browser                                            |
| LRCLIB         | Lyrics metadata only                                                               |

Noke does **not** rip, download, or rehost audio from Spotify, SoundCloud, or
any other platform, and it does not bypass platform restrictions. Import is
metadata-only: titles and your pasted lines, matched to sources that permit
streaming. See `src/lib/openverse.ts` and `src/app/api/` for the streaming
proxies' guardrails.

## Stack

- Next.js (App Router, Cache Components) + React + TypeScript
- Tailwind CSS 4
- Zustand (player) + TanStack Query (catalog) + Dexie (library)
- Motion + Lucide icons
- Vitest + Testing Library + Playwright

## Development

```bash
npm install
npm run dev        # http://localhost:3000
```

Scripts: `lint`, `typecheck`, `test` (unit), `test:e2e` (Playwright),
`build`, `format`.

Optional environment (see `.env.example`):

- `AUDIUS_API_KEY` — read-only Audius key (anonymous access works without one)
- `NEXT_PUBLIC_SITE_URL` — public origin for metadata/PWA links

## Principles

- Full tracks, not 30-second previews.
- Only sources that permit streaming.
- Local-first library. No account required.
- No ads, no trackers, no dark patterns.

## License

Code: MIT (see `LICENSE`). Music streamed through Noke remains under its
respective Audius, Creative Commons, or local licenses and is not bundled
with this repository.
