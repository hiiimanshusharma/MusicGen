"use client";

import Link from "next/link";
import Image from "next/image";
import MiniPlayer from "@/components/MiniPlayer";

/**
 * Sample preview URLs keyed by subcategory ID.
 * Replace with real CDN URLs when available.
 */
const SAMPLE_SONGS: Record<number, string> = {
  1:  "/samples/proposal.mp3",
  20: "/samples/birthday.mp3",
  4:  "/samples/wedding.mp3",
  3:  "/samples/anniversary.mp3",
  37: "/samples/friendship.mp3",
  32: "/samples/mother.mp3",
  54: "/samples/rap.mp3",
  43: "/samples/farewell.mp3",
};

interface PopularOccasion {
  subId: number;
  label: string;
  image: string;
  categoryId: number;
}

interface HeroProps {
  popularOccasions?: PopularOccasion[];
}

/**
 * Hero — Clean Bottom Dock Layout.
 *
 * UI/UX decisions:
 * - whitespace-balance: Stripped to essentials — headline, sub (1 line), 2 CTAs, dock
 * - primary-action: One dominant CTA; stats removed (shown later in CategoryBrowser)
 * - content-priority: Message first, discovery second (dock anchors bottom)
 * - typography: Display font on tiles, tracking-wide, text-white/70 for translucency
 * - visual-hierarchy: Size + spacing alone establish hierarchy — no decorative elements
 * - motion-meaning: Only tile scale on hover — nothing decorative
 */
export default function Hero({ popularOccasions = [] }: HeroProps) {
  return (
    <section className="relative min-h-screen hero-gradient flex flex-col overflow-hidden">

      {/* Ambient glow — subtle, cinematic top radial */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute -top-32 left-1/2 -translate-x-1/2 w-[800px] h-[500px] rounded-full blur-3xl"
          style={{ background: "radial-gradient(ellipse, rgba(212,165,116,0.12) 0%, transparent 70%)" }}
        />
      </div>

      {/* ── Hero Text ── */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-6 lg:px-8 pt-28 pb-0">

        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-display font-bold text-white leading-[1.1] mb-6 animate-slide-up tracking-tight max-w-3xl">
          Turn Your Story Into{" "}
          <span className="gradient-text">a Song</span>
        </h1>

        <p
          className="text-xl text-white/45 mb-10 animate-slide-up"
          style={{ animationDelay: "0.15s" }}
        >
          Custom songs for every special moment — weddings, birthdays &amp; more.
        </p>

        <div
          className="flex flex-row gap-4 items-center justify-center animate-slide-up"
          style={{ animationDelay: "0.3s" }}
        >
          <Link
            href="/create"
            id="hero-cta"
            className="px-8 py-4 rounded-full btn-accent text-lg font-semibold shadow-lg"
          >
            Create Your Song →
          </Link>
          <Link
            href="#how-it-works"
            className="px-8 py-4 rounded-full btn-ghost text-lg"
          >
            How It Works
          </Link>
        </div>
      </div>

      {/* ── Popular Occasions Dock ── */}
      {popularOccasions.length > 0 && (
        <div className="relative z-20 w-full pb-8 pt-10 animate-fade-in" style={{ animationDelay: "0.45s" }}>

          {/* Heading — clean, prominent, centered */}
          <h2 className="text-center text-2xl font-display font-semibold text-white mb-5 tracking-tight">
            Popular Occasions
          </h2>

          {/* Tiles — centered filmstrip */}
          <div className="flex gap-3 overflow-x-auto pb-1 px-6 lg:px-8 category-scroll snap-x snap-mandatory justify-center">
            {popularOccasions.map((item, index) => (
              <Link
                key={item.subId}
                href={`/create?subcategory=${item.subId}&category=${item.categoryId}`}
                className="group relative flex-shrink-0 rounded-xl overflow-hidden snap-start cursor-pointer"
                style={{
                  width: "145px",
                  aspectRatio: "2 / 2.4",
                  animationDelay: `${0.5 + index * 0.04}s`,
                }}
              >
                <Image
                  src={item.image}
                  alt={item.label}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                  sizes="145px"
                />

                {/* Very light gradient — image stays vivid */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

                {/* Mini play button — visible on hover */}
                {SAMPLE_SONGS[item.subId] && (
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10">
                    <MiniPlayer src={SAMPLE_SONGS[item.subId]} />
                  </div>
                )}

                {/* Tile label — large, display font, translucent */}
                <div className="absolute bottom-0 left-0 right-0 p-3">
                  <span
                    className="font-display font-semibold text-white/80 leading-tight block"
                    style={{ fontSize: "15px", letterSpacing: "0.02em" }}
                  >
                    {item.label}
                  </span>
                </div>

                {/* Hover accent border */}
                <div className="absolute inset-0 rounded-xl border border-transparent group-hover:border-accent-500/50 transition-colors duration-300" />
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Bottom fade */}
      <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-surface-950 to-transparent z-10 pointer-events-none" />
    </section>
  );
}
