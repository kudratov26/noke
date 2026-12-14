import type { Metadata } from "next";
import { ImportView } from "@/components/import/import-view";

export const metadata: Metadata = {
  title: "Import playlist",
  description:
    "Import a Spotify or SoundCloud playlist as metadata and match it to full-length streams on Noke.",
};

export default function ImportPage() {
  return <ImportView />;
}
