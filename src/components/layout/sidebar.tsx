"use client";

import {
  Heart,
  Home,
  Library,
  ListMusic,
  Plus,
  Scale,
  Search,
  Sparkles,
  Upload,
} from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { InstallButton } from "@/components/install-button";
import { Logo } from "@/components/logo";
import { ActiveSidebarNavLink, SidebarNavLink } from "./nav-link";
import { SidebarPlaylists } from "./sidebar-playlists";

const navItems = [
  { href: "/", label: "Home", icon: Home },
  { href: "/search", label: "Search", icon: Search },
  { href: "/cc", label: "CC Music", icon: Scale },
  { href: "/library", label: "Library", icon: Library },
];

export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-line/70 bg-coal/70 px-4 py-5 backdrop-blur-xl md:flex">
      <Link href="/" className="px-2" aria-label="Noke home">
        <Logo />
      </Link>

      <nav className="mt-8 space-y-1" aria-label="Main">
        {navItems.map(({ href, label, icon }) => (
          <Suspense
            key={href}
            fallback={<SidebarNavLink href={href} label={label} icon={icon} />}
          >
            <ActiveSidebarNavLink href={href} label={label} icon={icon} />
          </Suspense>
        ))}
      </nav>

      <div className="mt-7 border-t border-line/70 pt-5">
        <div className="flex items-center justify-between px-3">
          <span className="text-[10px] font-semibold tracking-[0.18em] text-fog uppercase">
            Your space
          </span>
          <Plus className="size-3.5 text-fog" />
        </div>
        <div className="mt-3 space-y-1">
          <Link
            href="/library?tab=favorites"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-fog transition hover:bg-surface hover:text-cream"
          >
            <Heart className="size-4" />
            Liked songs
          </Link>
          <Link
            href="/library?tab=playlists"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-fog transition hover:bg-surface hover:text-cream"
          >
            <ListMusic className="size-4" />
            Playlists
          </Link>
          <Link
            href="/import"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-fog transition hover:bg-surface hover:text-cream"
          >
            <Upload className="size-4" />
            Import playlist
          </Link>
        </div>
        <Suspense fallback={null}>
          <SidebarPlaylists />
        </Suspense>
      </div>

      <div className="mt-auto">
        <div className="rounded-2xl border border-acid/20 bg-acid/[0.06] p-4">
          <Sparkles className="size-4 text-acid" />
          <p className="mt-3 text-sm font-semibold tracking-tight">Full songs. No ads.</p>
          <p className="mt-1 text-xs leading-5 text-fog">
            Noke streams from open catalogs and never sells your attention.
          </p>
          <a
            href="https://audius.co"
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex items-center gap-1 text-[11px] font-medium text-acid hover:underline"
          >
            Powered by Audius
          </a>
        </div>
        <div className="mt-4 px-2">
          <InstallButton />
        </div>
        <p className="mt-4 px-2 text-[10px] leading-4 text-fog/70">
          Local-first. No account. No tracking.
        </p>
      </div>
    </aside>
  );
}
