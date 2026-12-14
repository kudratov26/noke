"use client";

import { ListMusic } from "lucide-react";
import Link from "next/link";
import { useLocalPlaylists } from "@/hooks/use-library";

export function SidebarPlaylists() {
  const playlists = useLocalPlaylists();
  if (!playlists || playlists.length === 0) return null;

  return (
    <div className="mt-1 space-y-0.5">
      {playlists.slice(0, 5).map((playlist) => (
        <Link
          key={playlist.id}
          href={`/playlist/${playlist.id}`}
          className="flex items-center gap-3 rounded-xl px-3 py-2 text-xs text-fog transition hover:bg-surface hover:text-cream"
        >
          <ListMusic className="size-3.5 shrink-0" />
          <span className="truncate">{playlist.name}</span>
        </Link>
      ))}
    </div>
  );
}
