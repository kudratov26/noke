import {
  ArrowUpRight,
  Disc3,
  Heart,
  ListMusic,
  Play,
  Search,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/logo";

const features = [
  {
    icon: Disc3,
    title: "Full-length, always",
    body: "No 30-second teasers. Tracks stream in full from catalogs that allow it.",
  },
  {
    icon: Heart,
    title: "Yours, on your device",
    body: "Favorites, playlists and history live in your browser. No account, no tracking.",
  },
  {
    icon: Sparkles,
    title: "Zero ad breaks",
    body: "No pre-rolls, no banners, no interruptions. Just the music you chose.",
  },
];

export default function Home() {
  return (
    <div className="relative mx-auto min-h-dvh max-w-7xl px-5 pb-16 sm:px-8">
      <header className="flex h-20 items-center justify-between">
        <Logo />
        <nav className="hidden items-center gap-1 rounded-full border border-line/80 bg-coal/70 p-1 text-sm text-fog backdrop-blur md:flex">
          <span className="rounded-full bg-cream px-4 py-2 font-medium text-ink">
            Home
          </span>
          <span className="px-4 py-2 opacity-50">Search</span>
          <span className="px-4 py-2 opacity-50">Library</span>
        </nav>
        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-2 rounded-full border border-line px-3 py-1.5 text-xs text-fog sm:flex">
            <span className="size-1.5 rounded-full bg-acid" />
            Powered by Audius
          </span>
          <Link
            href="#listen"
            className="grid size-10 place-items-center rounded-full bg-acid text-ink transition hover:brightness-110"
            aria-label="Start listening"
          >
            <Play className="size-4 fill-current" />
          </Link>
        </div>
      </header>

      <main className="grid gap-12 pt-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:pt-16">
        <section className="animate-rise">
          <p className="mb-6 flex items-center gap-2 text-xs font-medium tracking-[0.22em] text-fog uppercase">
            <span className="size-1.5 rounded-full bg-acid" />
            Open catalog. Open ears.
          </p>
          <h1 className="text-balance text-6xl leading-[0.92] font-medium tracking-[-0.05em] sm:text-7xl lg:text-[6.4rem]">
            <span className="font-display italic">Full songs.</span>
            <br />
            No noise.
          </h1>
          <p className="mt-7 max-w-md text-base leading-7 text-fog sm:text-lg">
            A player for people who just want to listen. Stream full-length tracks from
            open and licensed catalogs — with no ads, no account, and no nonsense.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link
              href="#listen"
              className="inline-flex items-center gap-2 rounded-full bg-acid px-6 py-3.5 text-sm font-semibold text-ink transition hover:brightness-110"
            >
              <Play className="size-4 fill-current" />
              Start listening
            </Link>
            <Link
              href="#how"
              className="inline-flex items-center gap-2 rounded-full border border-line px-6 py-3.5 text-sm font-medium text-cream transition hover:border-fog/60 hover:bg-surface"
            >
              How it works
              <ArrowUpRight className="size-4" />
            </Link>
          </div>
          <dl className="mt-12 grid max-w-md grid-cols-3 gap-4 border-t border-line/70 pt-6">
            {[
              ["0", "ads"],
              ["0", "accounts"],
              ["100%", "full tracks"],
            ].map(([value, label]) => (
              <div key={label}>
                <dt className="text-2xl font-semibold tracking-tight">{value}</dt>
                <dd className="mt-1 text-xs tracking-wide text-fog uppercase">{label}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section
          id="listen"
          className="relative animate-rise lg:pl-8"
          aria-label="Preview"
        >
          <div className="absolute -inset-10 -z-10 rounded-full bg-acid/10 blur-3xl" />
          <div className="relative mx-auto max-w-md">
            <div className="absolute -top-4 -right-3 z-20 rotate-6 rounded-full border border-ink/20 bg-ember px-3 py-1.5 text-[11px] font-bold tracking-wide text-ink uppercase shadow-xl">
              Now playing
            </div>
            <div className="overflow-hidden rounded-[2rem] border border-line/80 bg-surface shadow-2xl shadow-black/50">
              <div className="relative aspect-square overflow-hidden bg-[radial-gradient(circle_at_30%_20%,#d7ff3f_0%,#3b4d1f_34%,#15171a_72%)]">
                <div className="absolute inset-0 bg-[linear-gradient(145deg,rgba(255,255,255,0.28),transparent_45%,rgba(0,0,0,0.4))]" />
                <div className="absolute inset-6 rounded-full border border-white/15" />
                <div className="absolute inset-12 animate-spin-slow rounded-full border border-white/10">
                  <div className="absolute top-0 left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cream" />
                </div>
                <div className="absolute inset-0 grid place-items-center">
                  <span className="font-display text-[8rem] leading-none text-cream/95 italic">
                    N
                  </span>
                </div>
                <span className="absolute bottom-5 left-5 rounded-full bg-ink/60 px-3 py-1 text-[10px] tracking-[0.2em] text-cream/80 uppercase backdrop-blur">
                  Noke radio
                </span>
              </div>
              <div className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-semibold tracking-tight">
                      A little less ordinary
                    </h2>
                    <p className="mt-1 text-sm text-fog">Noke · Open catalog mix</p>
                  </div>
                  <button
                    type="button"
                    className="grid size-12 shrink-0 place-items-center rounded-full bg-acid text-ink"
                    aria-label="Play preview"
                  >
                    <Play className="size-5 fill-current" />
                  </button>
                </div>
                <div className="mt-6 h-1 overflow-hidden rounded-full bg-line">
                  <div className="h-full w-[38%] rounded-full bg-acid" />
                </div>
                <div className="mt-2 flex justify-between text-[11px] text-fog tabular-nums">
                  <span>1:24</span>
                  <span>3:42</span>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-line/70 pt-4 text-fog">
                  <div className="flex items-center gap-4">
                    <Heart className="size-4" />
                    <ListMusic className="size-4" />
                    <Search className="size-4" />
                  </div>
                  <span className="text-[10px] tracking-[0.18em] uppercase">
                    Full-length stream
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <section
        id="how"
        className="mt-24 grid gap-4 border-t border-line/70 pt-10 md:grid-cols-3"
      >
        {features.map(({ icon: Icon, title, body }, index) => (
          <article
            key={title}
            className="group rounded-card border border-line/70 bg-coal/50 p-6 transition hover:border-fog/30 hover:bg-surface/70"
          >
            <div className="flex items-center justify-between">
              <span className="grid size-10 place-items-center rounded-full bg-surface text-acid">
                <Icon className="size-5" />
              </span>
              <span className="text-xs text-fog tabular-nums">0{index + 1}</span>
            </div>
            <h2 className="mt-7 text-lg font-semibold tracking-tight">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-fog">{body}</p>
          </article>
        ))}
      </section>

      <footer className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-line/70 pt-6 text-xs text-fog">
        <p>Built for listening, not monetizing attention.</p>
        <p>Audius · Creative Commons · local files</p>
      </footer>
    </div>
  );
}
