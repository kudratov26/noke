"use client";

import { Check, ListPlus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import type { Track } from "@/lib/types";
import { usePlayerStore } from "@/store/player";

export function AddToQueueButton({
  track,
  className,
}: {
  track: Track;
  className?: string;
}) {
  const addToQueue = usePlayerStore((state) => state.addToQueue);
  const [added, setAdded] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    };
  }, []);

  const onClick = () => {
    addToQueue(track);
    setAdded(true);
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    timeoutRef.current = window.setTimeout(() => setAdded(false), 1800);
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-line px-4 py-2.5 text-sm font-medium text-cream transition hover:border-fog/50 hover:bg-surface",
        className,
      )}
    >
      {added ? <Check className="size-4 text-acid" /> : <ListPlus className="size-4" />}
      {added ? "Added to queue" : "Add to queue"}
    </button>
  );
}
