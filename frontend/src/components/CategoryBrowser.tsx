"use client";

import Image from "next/image";
import {
  Heart,
  Gem,
  Cake,
  Users,
  HandHeart,
  Sparkle,
  PartyPopper,
  Music,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface SubCategory {
  id: number;
  name: string;
}

interface Category {
  id: number;
  name: string;
  illustration_url?: string;
  sample_song_url?: string;
  subcategories: SubCategory[];
}

interface CategoryBrowserProps {
  categories: Category[];
  onSubcategoryClick?: (subcategory: SubCategory, category: Category) => void;
}

const iconMap: Record<string, LucideIcon> = {
  "Romantic Moments": Heart,
  "Wedding & Ceremonies": Gem,
  "Birthdays & Celebrations": Cake,
  "Family Moments": Users,
  "Friendship & Social": HandHeart,
  "Emotional & Personal": Sparkle,
  "Fun & Surprises": PartyPopper,
};

/** Category → background image mapping */
const categoryBgMap: Record<string, string> = {
  "Romantic Moments": "/tiles/cat-romantic.png",
  "Wedding & Ceremonies": "/tiles/cat-wedding.png",
  "Birthdays & Celebrations": "/tiles/cat-celebration.png",
  "Family Moments": "/tiles/cat-family.png",
  "Friendship & Social": "/tiles/cat-friendship.png",
  "Emotional & Personal": "/tiles/cat-emotional.png",
  "Fun & Surprises": "/tiles/cat-fun.png",
};

/**
 * Priority ordering per category — highest commercial potential first.
 */
const PRIORITY_ORDER: Record<string, number[]> = {
  "Romantic Moments": [1, 3, 10, 2, 8, 4, 5, 6, 7, 9],
  "Wedding & Ceremonies": [19, 11, 15, 18, 13, 14, 16, 17, 12],
  "Birthdays & Celebrations": [20, 21, 22, 24, 23, 25, 28, 26, 27],
  "Family Moments": [32, 33, 34, 29, 30, 31, 35, 36],
  "Friendship & Social": [37, 38, 43, 40, 41, 39, 42, 44],
  "Emotional & Personal": [46, 47, 48, 45, 49, 50, 51, 52],
  "Fun & Surprises": [54, 53, 59, 57, 55],
};

function sortSubcategories(subcategories: SubCategory[], categoryName: string): SubCategory[] {
  const order = PRIORITY_ORDER[categoryName];
  if (!order) return subcategories;
  const sorted: SubCategory[] = [];
  const remaining = [...subcategories];
  for (const id of order) {
    const idx = remaining.findIndex((s) => s.id === id);
    if (idx !== -1) sorted.push(remaining.splice(idx, 1)[0]);
  }
  return [...sorted, ...remaining];
}

/**
 * Netflix-style category browser (FR-004).
 *
 * UI/UX decisions:
 * - Removed sidebar — Netflix rows are more discoverable and scannable
 * - Each category = one labeled horizontal-scroll row (16:9 landscape tiles)
 * - visual-hierarchy: Category name is row header (text-xl bold), subcategory label overlaid on tile
 * - hover:scale-105 on tiles with z-index lift for Netflix zoom effect
 * - snap-x for clean swipe on touch devices
 * - font-display on tile labels for premium feel
 */
export default function CategoryBrowser({ categories, onSubcategoryClick }: CategoryBrowserProps) {
  if (categories.length === 0) return null;

  return (
    <section id="categories" className="py-16 bg-surface-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section header */}
        <div className="mb-10">
          <h2 className="text-3xl sm:text-4xl font-display font-bold text-white tracking-tight">
            Choose Your <span className="gradient-text">Moment</span>
          </h2>
          <p className="text-surface-400 mt-2 text-base">
            Browse occasions and find the perfect song for your story.
          </p>
        </div>

        {/* Netflix rows — one per category */}
        <div className="space-y-10">
          {categories.map((cat) => {
            const Icon = iconMap[cat.name] || Music;
            const bgImage = categoryBgMap[cat.name] || "/tiles/cat-romantic.png";
            const sortedSubs = sortSubcategories(cat.subcategories, cat.name);

            return (
              <div key={cat.id}>
                {/* Row header */}
                <div className="flex items-center gap-2 mb-3">
                  <Icon className="w-4 h-4 text-accent-500 flex-shrink-0" strokeWidth={1.5} />
                  <h3 className="text-lg font-display font-semibold text-white tracking-tight">
                    {cat.name}
                  </h3>
                </div>

                {/* Horizontal scroll row of tiles */}
                <div className="flex gap-3 overflow-x-auto pb-3 category-scroll snap-x snap-mandatory -mx-1 px-1">
                  {sortedSubs.map((sub) => (
                    <button
                      key={sub.id}
                      onClick={() => onSubcategoryClick?.(sub, cat)}
                      className="group relative flex-shrink-0 w-[200px] sm:w-[220px] lg:w-[240px] aspect-[16/9] rounded-lg overflow-hidden snap-start cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
                    >
                      {/* Background image */}
                      <Image
                        src={bgImage}
                        alt={sub.name}
                        fill
                        className="object-cover transition-transform duration-400 group-hover:scale-110"
                        sizes="(max-width: 640px) 200px, (max-width: 1024px) 220px, 240px"
                      />

                      {/* Gradient overlay — dark at bottom for label */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent group-hover:from-black/60 transition-colors duration-300" />

                      {/* Subcategory label — overlaid, display font */}
                      <div className="absolute bottom-0 left-0 right-0 p-3">
                        <span className="font-display font-semibold text-white/85 text-sm leading-tight block drop-shadow-md">
                          {sub.name}
                        </span>
                      </div>

                      {/* Hover accent border — Netflix-style white/gold highlight */}
                      <div className="absolute inset-0 rounded-lg border-2 border-transparent group-hover:border-white/30 transition-colors duration-200" />
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
