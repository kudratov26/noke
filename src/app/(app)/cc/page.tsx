import type { Metadata } from "next";
import { CcView } from "@/components/cc/cc-view";

export const metadata: Metadata = {
  title: "Creative Commons music",
  description:
    "Stream full-length Creative Commons music licensed by its creators, via Openverse.",
};

export default function CcPage() {
  return <CcView />;
}
