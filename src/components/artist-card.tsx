import { BadgeCheck, Users } from "lucide-react";
import Link from "next/link";
import { Artwork } from "@/components/artwork";
import { formatCount } from "@/lib/format";
import type { ArtistSummary } from "@/lib/types";

export function ArtistCard({ artist }: { artist: ArtistSummary }) {
  return (
    <Link
      href={`/artist/${artist.id}`}
      className="group rounded-2xl border border-line/60 bg-coal/40 p-4 text-center transition hover:border-fog/30 hover:bg-surface/60"
    >
      <Artwork
        artwork={artist.avatar}
        alt={artist.name}
        size="medium"
        className="mx-auto aspect-square w-full rounded-full"
        imageClassName="transition duration-500 group-hover:scale-105"
      />
      <h3 className="mt-3 flex items-center justify-center gap-1 truncate text-sm font-semibold tracking-tight">
        <span className="truncate">{artist.name}</span>
        {artist.verified && <BadgeCheck className="size-3.5 shrink-0 text-acid" />}
      </h3>
      <p className="mt-1 flex items-center justify-center gap-1 text-[11px] text-fog">
        <Users className="size-3" />
        {formatCount(artist.followerCount)} followers
      </p>
    </Link>
  );
}
