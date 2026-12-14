"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { AudioEngine } from "@/components/player/audio-engine";
import { NowPlaying } from "@/components/player/now-playing";
import { PlayerBar } from "@/components/player/player-bar";
import { useKeyboardShortcuts } from "@/hooks/use-keyboard-shortcuts";
import { cn } from "@/lib/cn";
import { useCurrentTrack } from "@/store/player";
import { MobileNav } from "./mobile-nav";
import { Sidebar } from "./sidebar";

export function AppShell({ children }: { children: React.ReactNode }) {
  useKeyboardShortcuts();
  const currentTrack = useCurrentTrack();

  return (
    <div className="min-h-dvh">
      <AudioEngine />
      <Sidebar />

      <header className="fixed top-0 right-0 left-0 z-30 flex h-16 items-center justify-between border-b border-line/60 bg-ink/80 px-4 backdrop-blur-xl md:hidden">
        <Link href="/" aria-label="Noke home">
          <Logo compact />
        </Link>
        <Link
          href="/search"
          className="grid size-10 place-items-center rounded-full border border-line text-cream transition hover:bg-surface"
          aria-label="Search"
        >
          <Search className="size-4" />
        </Link>
      </header>

      <main
        className={cn(
          "px-4 pt-20 pb-44 sm:px-6 md:pt-0 md:pb-28 md:pl-72",
          !currentTrack && "pb-24 md:pb-8",
        )}
      >
        <div className="mx-auto max-w-[1500px]">{children}</div>
      </main>

      <PlayerBar />
      <MobileNav />
      <NowPlaying />
    </div>
  );
}
