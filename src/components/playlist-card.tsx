import { ListMusic } from "lucide-react";
import Link from "next/link";
import { Artwork } from "@/components/artwork";
import { formatCount } from "@/lib/format";
import type { Playlist } from "@/lib/types";

export function PlaylistCard({ playlist }: { playlist: Playlist }) {
  return (
    <Link href={`/playlist/${playlist.id}`} className="group block min-w-0">
      <div className="relative overflow-hidden rounded-2xl border border-line/60 bg-surface">
        <Artwork
          artwork={playlist.artwork}
          alt={playlist.name}
          size="medium"
          className="aspect-square"
          imageClassName="transition duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
        <span className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-ink/60 px-2.5 py-1 text-[10px] font-medium text-cream/80 backdrop-blur">
          <ListMusic className="size-3" />
          {formatCount(playlist.trackCount)}{" "}
          {playlist.trackCount === 1 ? "track" : "tracks"}
        </span>
      </div>
      <h3 className="mt-3 truncate text-sm font-semibold tracking-tight transition group-hover:text-acid">
        {playlist.name}
      </h3>
      <p className="mt-0.5 truncate text-xs text-fog">
        {playlist.description ?? playlist.artist.name}
      </p>
    </Link>
  );
}
