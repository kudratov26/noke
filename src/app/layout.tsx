import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Instrument_Serif, Space_Grotesk } from "next/font/google";
import { Providers } from "@/components/providers";
import "./globals.css";

const space = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space",
  display: "swap",
});

const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Noke — full songs, no noise",
    template: "%s · Noke",
  },
  description:
    "An ad-free, local-first music player streaming full-length tracks from open and licensed catalogs.",
  applicationName: "Noke",
  keywords: ["music player", "Audius", "streaming", "ad-free", "open music"],
  openGraph: {
    title: "Noke — full songs, no noise",
    description:
      "An ad-free, local-first music player streaming full-length tracks from open and licensed catalogs.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#08080a",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${space.variable} ${serif.variable}`}>
      <body className="grain min-h-dvh">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
