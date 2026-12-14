"use client";

import { Heart } from "lucide-react";
import { useIsLiked } from "@/hooks/use-library";
import { cn } from "@/lib/cn";
import { toggleLiked } from "@/lib/library/db";
import type { Track } from "@/lib/types";

export function LikeButton({
  track,
  size = "md",
  showLabel = false,
  className,
}: {
  track: Track;
  size?: "sm" | "md";
  showLabel?: boolean;
  className?: string;
}) {
  const liked = useIsLiked(track.id);
  const iconSize = size === "sm" ? "size-3.5" : "size-4";

  return (
    <button
      type="button"
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        void toggleLiked(track);
      }}
      aria-pressed={liked}
      aria-label={
        liked ? `Remove ${track.title} from liked songs` : `Like ${track.title}`
      }
      title={liked ? "Remove from liked songs" : "Like"}
      className={cn(
        "inline-flex shrink-0 items-center justify-center gap-2 rounded-full transition",
        showLabel
          ? "border border-line px-4 py-2.5 text-sm font-medium hover:border-fog/50 hover:bg-surface"
          : size === "sm"
            ? "size-7"
            : "size-8",
        liked ? "text-ember" : "text-fog hover:text-cream",
        className,
      )}
    >
      <Heart className={cn(iconSize, liked && "fill-current")} />
      {showLabel && <span>{liked ? "Liked" : "Like"}</span>}
    </button>
  );
}
