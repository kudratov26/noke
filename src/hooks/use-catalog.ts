import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";
import type { ArtistDetail, Playlist, SearchResults, Track } from "@/lib/types";

export function useTrending(genre?: string) {
  return useQuery({
    queryKey: ["trending", genre ?? "all"],
    queryFn: () => {
      const params = new URLSearchParams({ limit: "24" });
      if (genre) params.set("genre", genre);
      return apiFetch<{ tracks: Track[] }>(`/api/catalog/trending?${params}`).then(
        (data) => data.tracks,
      );
    },
  });
}

export function useSearch(query: string) {
  const trimmed = query.trim();
  return useQuery({
    queryKey: ["search", trimmed],
    queryFn: () => {
      const params = new URLSearchParams({ q: trimmed, limit: "12" });
      return apiFetch<SearchResults>(`/api/catalog/search?${params}`);
    },
    enabled: trimmed.length > 0,
  });
}

export function useTrack(id: string | null) {
  return useQuery({
    queryKey: ["track", id],
    queryFn: () =>
      apiFetch<{ track: Track }>(`/api/catalog/track/${id}`).then((d) => d.track),
    enabled: Boolean(id),
  });
}

export function useArtist(id: string | null) {
  return useQuery({
    queryKey: ["artist", id],
    queryFn: () =>
      apiFetch<{ artist: ArtistDetail }>(`/api/catalog/artist/${id}`).then(
        (d) => d.artist,
      ),
    enabled: Boolean(id),
  });
}

export function usePlaylist(id: string | null) {
  return useQuery({
    queryKey: ["playlist", id],
    queryFn: () =>
      apiFetch<{ playlist: Playlist }>(`/api/catalog/playlist/${id}`).then(
        (d) => d.playlist,
      ),
    enabled: Boolean(id),
  });
}
