# Noke

Full-length music streaming without ads, built on open and licensed catalogs.

Noke is a local-first, installable web music player powered by [Audius](https://audius.co), with support for Creative Commons catalogs and local music. No ad SDKs, no third-party trackers, no rehosting of copyrighted audio.

## Status

Under active development.

## Stack

- Next.js (App Router) + React + TypeScript
- Tailwind CSS
- Zustand + TanStack Query
- Dexie / IndexedDB
- Vitest + Testing Library + Playwright

## Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Principles

- Full tracks, not 30-second previews.
- Only sources that permit streaming.
- Local-first library. No account required.
- No ads, no trackers, no dark patterns.
