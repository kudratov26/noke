import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchView } from "@/components/search/search-view";
import { PageLoading } from "@/components/states";

export const metadata: Metadata = {
  title: "Search",
  description: "Search full-length tracks, artists, and playlists on Noke.",
};

export default function SearchPage() {
  return (
    <Suspense fallback={<PageLoading label="Opening search…" />}>
      <SearchView />
    </Suspense>
  );
}
