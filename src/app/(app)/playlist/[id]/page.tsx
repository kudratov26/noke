import type { Metadata } from "next";
import { Suspense } from "react";
import { PageLoading } from "@/components/states";
import { PlaylistView } from "@/components/playlist/playlist-view";

export const metadata: Metadata = {
  title: "Playlist",
};

export default function PlaylistPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<PageLoading label="Loading playlist…" />}>
      <PlaylistRoute params={params} />
    </Suspense>
  );
}

async function PlaylistRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PlaylistView id={id} />;
}
