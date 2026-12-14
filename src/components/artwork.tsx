"use client";

import { Music2 } from "lucide-react";
import { useMemo, useState } from "react";
import { artworkCandidates } from "@/lib/artwork";
import { cn } from "@/lib/cn";
import type { Artwork as ArtworkData } from "@/lib/types";

type ArtworkSize = "small" | "medium" | "large";

export function Artwork({
  artwork,
  alt,
  size = "medium",
  className,
  imageClassName,
}: {
  artwork?: ArtworkData;
  alt: string;
  size?: ArtworkSize;
  className?: string;
  imageClassName?: string;
}) {
  const candidates = useMemo(() => artworkCandidates(artwork, size), [artwork, size]);
  const [failed, setFailed] = useState<string[]>([]);

  const source = candidates.find((candidate) => !failed.includes(candidate));

  return (
    <div
      className={cn(
        "relative isolate overflow-hidden bg-[radial-gradient(circle_at_30%_20%,#2c3020,#17171b_65%)]",
        className,
      )}
    >
      {source ? (
        // eslint-disable-next-line @next/next/no-img-element -- artworks have dynamic mirrors and need an onError fallback chain.
        <img
          src={source}
          alt={alt}
          loading="lazy"
          decoding="async"
          draggable={false}
          onError={() => setFailed((current) => [...current, source])}
          className={cn("size-full object-cover", imageClassName)}
        />
      ) : (
        <div className="grid size-full place-items-center text-fog/50" aria-hidden>
          <Music2 className="size-1/4 min-h-5 min-w-5" />
        </div>
      )}
    </div>
  );
}
