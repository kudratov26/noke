import type { Metadata } from "next";
import { Suspense } from "react";
import { PageLoading } from "@/components/states";
import { TrackView } from "@/components/track/track-view";

export const metadata: Metadata = {
  title: "Track",
};

export default function TrackPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<PageLoading label="Loading track…" />}>
      <TrackRoute params={params} />
    </Suspense>
  );
}

async function TrackRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <TrackView id={id} />;
}
