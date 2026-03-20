"use client";

import Link from "next/link";

/**
 * Hero component (FR-001).
 * Headline: "Turn Your Story Into a Song"
 * CTA: "Create Your Song"
 */
export default function Hero() {
  return (
    <section className="relative min-h-screen hero-gradient flex items-center justify-center overflow-hidden">
      {/* Animated background orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-600/20 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-accent-600/20 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: "1.5s" }} />
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-primary-400/10 rounded-full blur-2xl animate-pulse-slow" style={{ animationDelay: "3s" }} />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-4 text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-8 animate-fade-in">
          <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
          <span className="text-sm text-surface-200">AI-Powered Custom Songs</span>
        </div>

        {/* Main Headline */}
        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-display font-bold text-white leading-tight mb-6 animate-slide-up">
          Turn Your Story Into{" "}
          <span className="gradient-text">a Song</span>
        </h1>

        {/* Sub-headline */}
        <p className="text-lg sm:text-xl text-surface-200 max-w-2xl mx-auto mb-10 animate-slide-up" style={{ animationDelay: "0.2s" }}>
          Create fully personalized AI-generated songs for weddings, birthdays,
          anniversaries, and every special moment. Tell us your story, and we'll
          craft a song that's uniquely yours.
        </p>

        {/* CTA Button */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-slide-up" style={{ animationDelay: "0.4s" }}>
          <Link
            href="/create"
            id="hero-cta"
            className="px-8 py-4 rounded-full btn-shimmer text-white text-lg font-semibold shadow-xl shadow-primary-600/25 hover:shadow-primary-600/40 transition-shadow"
          >
            Create Your Song →
          </Link>
          <Link
            href="#how-it-works"
            className="px-8 py-4 rounded-full glass text-white text-lg font-medium hover:bg-white/10 transition-colors"
          >
            How It Works
          </Link>
        </div>

        {/* Stats */}
        <div className="flex justify-center gap-12 mt-16 animate-fade-in" style={{ animationDelay: "0.6s" }}>
          <div className="text-center">
            <div className="text-2xl font-bold text-white">8</div>
            <div className="text-sm text-surface-200">Categories</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-white">70+</div>
            <div className="text-sm text-surface-200">Occasions</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-white">6</div>
            <div className="text-sm text-surface-200">Languages</div>
          </div>
        </div>
      </div>

      {/* Bottom fade */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-surface-950 to-transparent" />
    </section>
  );
}
