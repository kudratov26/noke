import type { Metadata } from "next";
import { Suspense } from "react";
import { ArtistView } from "@/components/artist/artist-view";
import { PageLoading } from "@/components/states";

export const metadata: Metadata = {
  title: "Artist",
};

export default function ArtistPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<PageLoading label="Loading artist…" />}>
      <ArtistRoute params={params} />
    </Suspense>
  );
}

async function ArtistRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ArtistView id={id} />;
}
