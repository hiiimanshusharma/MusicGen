"use client";

import {
  Heart,
  Gem,
  Cake,
  Users,
  HandHeart,
  Sparkle,
  PartyPopper,
  Briefcase,
  Music,
  ArrowRight,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface CategoryCardProps {
  name: string;
  illustrationUrl?: string;
  sampleSongUrl?: string;
  subcategoryCount: number;
  onClick?: () => void;
}

/** SVG icon map — replaces emojis with Lucide icons */
const iconMap: Record<string, LucideIcon> = {
  "Romantic Moments": Heart,
  "Wedding & Ceremonies": Gem,
  "Birthdays & Celebrations": Cake,
  "Family Moments": Users,
  "Friendship & Social": HandHeart,
  "Emotional & Personal": Sparkle,
  "Fun & Creative": PartyPopper,
  "Business & Professional": Briefcase,
};

/**
 * Category card component (FR-005).
 * Each card contains: Category name, Illustration, Play button, Sample song preview, Progress bar, Duration.
 */
export default function CategoryCard({
  name,
  subcategoryCount,
  onClick,
}: CategoryCardProps) {
  const Icon = iconMap[name] || Music;

  return (
    <div
      className="group relative min-w-[280px] max-w-[280px] rounded-2xl overflow-hidden card-hover cursor-pointer"
      onClick={onClick}
    >
      {/* Card background */}
      <div className="absolute inset-0 bg-gradient-to-br from-surface-800 to-surface-900 group-hover:from-surface-800 group-hover:to-surface-800 transition-all duration-300" />

      {/* Subtle glow effect on hover */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-accent-500/8 rounded-full blur-2xl" />
      </div>

      <div className="relative p-6">
        {/* Icon container */}
        <div className="w-12 h-12 rounded-xl bg-accent-500/10 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform duration-200">
          <Icon className="w-5 h-5 text-accent-500" strokeWidth={1.5} />
        </div>

        {/* Category name */}
        <h3 className="text-base font-semibold text-white mb-1.5">
          {name}
        </h3>

        {/* Subcategory count */}
        <p className="text-sm text-surface-400 mb-4">
          {subcategoryCount} occasion{subcategoryCount !== 1 ? "s" : ""}
        </p>

        {/* Explore button */}
        <div className="flex items-center gap-1.5 text-sm text-accent-500 font-medium group-hover:text-accent-400 transition-colors duration-200">
          <span>Explore</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform duration-200" strokeWidth={2} />
        </div>
      </div>

      {/* Bottom accent line */}
      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent-500/50 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />
    </div>
  );
}
