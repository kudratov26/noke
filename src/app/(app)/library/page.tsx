import type { Metadata } from "next";
import { Suspense } from "react";
import { LibraryView } from "@/components/library/library-view";
import { PageLoading } from "@/components/states";

export const metadata: Metadata = {
  title: "Library",
  description: "Your liked songs, playlists, and listening history — saved locally.",
};

export default function LibraryPage() {
  return (
    <Suspense fallback={<PageLoading label="Opening your library…" />}>
      <LibraryView />
    </Suspense>
  );
}
