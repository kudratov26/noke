import { ListMusic } from "lucide-react";
import Link from "next/link";
import { Artwork } from "@/components/artwork";
import { formatCount, formatTotalDuration } from "@/lib/format";
import type { LocalPlaylist } from "@/lib/library/types";

export function LocalPlaylistCard({ playlist }: { playlist: LocalPlaylist }) {
  const artwork = playlist.tracks[0]?.artwork;
  const totalDuration = playlist.tracks.reduce((sum, track) => sum + track.duration, 0);

  return (
    <Link href={`/playlist/${playlist.id}`} className="group block min-w-0">
      <div className="relative overflow-hidden rounded-2xl border border-line/60 bg-surface">
        {artwork ? (
          <Artwork
            artwork={artwork}
            alt=""
            size="medium"
            className="aspect-square"
            imageClassName="transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="grid aspect-square place-items-center bg-[radial-gradient(circle_at_30%_20%,#2c3020,#17171b_65%)] text-fog/50">
            <ListMusic className="size-10" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
        <span className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-ink/60 px-2.5 py-1 text-[10px] font-medium text-cream/80 backdrop-blur">
          <ListMusic className="size-3" />
          {formatCount(playlist.tracks.length)}{" "}
          {playlist.tracks.length === 1 ? "track" : "tracks"}
        </span>
      </div>
      <h3 className="mt-3 truncate text-sm font-semibold tracking-tight transition group-hover:text-acid">
        {playlist.name}
      </h3>
      <p className="mt-0.5 truncate text-xs text-fog">
        {playlist.description ||
          (totalDuration > 0
            ? formatTotalDuration(totalDuration)
            : "Your local playlist")}
      </p>
    </Link>
  );
}
