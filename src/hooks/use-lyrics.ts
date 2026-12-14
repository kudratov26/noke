"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";
import type { Lyrics, Track } from "@/lib/types";

export function useLyrics(track: Track | null | undefined) {
  const title = track?.title ?? "";
  const artist = track?.artist.name ?? "";
  const duration = track ? Math.round(track.duration) : 0;
  return useQuery({
    queryKey: ["lyrics", track?.id ?? "none", title, artist, duration],
    queryFn: () => {
      const params = new URLSearchParams({ title, artist });
      if (duration > 0) params.set("duration", String(duration));
      return apiFetch<Lyrics>(`/api/lyrics?${params}`);
    },
    enabled: Boolean(track && title && artist),
    staleTime: 1000 * 60 * 60,
    retry: 1,
  });
}
