"use client";

interface CategoryCardProps {
  name: string;
  illustrationUrl?: string;
  sampleSongUrl?: string;
  subcategoryCount: number;
  onClick?: () => void;
}

/**
 * Category card component (FR-005).
 * Each card contains: Category name, Illustration, Play button, Sample song preview, Progress bar, Duration.
 */
export default function CategoryCard({
  name,
  illustrationUrl,
  subcategoryCount,
  onClick,
}: CategoryCardProps) {
  // Category emoji mapping for visual flair
  const emojiMap: Record<string, string> = {
    "Romantic Moments": "💕",
    "Wedding & Ceremonies": "💍",
    "Birthdays & Celebrations": "🎂",
    "Family Moments": "👨‍👩‍👧‍👦",
    "Friendship & Social": "🤝",
    "Emotional & Personal": "💝",
    "Fun & Creative": "🎉",
    "Business & Professional": "💼",
  };

  const emoji = emojiMap[name] || "🎵";

  return (
    <div
      className="group relative min-w-[280px] max-w-[280px] rounded-2xl overflow-hidden card-hover cursor-pointer"
      onClick={onClick}
    >
      {/* Card background with gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-surface-800 to-surface-900 group-hover:from-primary-950 group-hover:to-surface-900 transition-all duration-500" />

      {/* Glow effect on hover */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary-500/20 rounded-full blur-2xl" />
        <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-accent-500/10 rounded-full blur-2xl" />
      </div>

      <div className="relative p-6">
        {/* Emoji illustration */}
        <div className="w-16 h-16 rounded-2xl glass flex items-center justify-center text-3xl mb-4 group-hover:scale-110 transition-transform">
          {emoji}
        </div>

        {/* Category name */}
        <h3 className="text-lg font-display font-semibold text-white mb-2">
          {name}
        </h3>

        {/* Subcategory count */}
        <p className="text-sm text-surface-200 mb-4">
          {subcategoryCount} occasion{subcategoryCount !== 1 ? "s" : ""}
        </p>

        {/* Explore button */}
        <div className="flex items-center gap-2 text-sm text-primary-400 font-medium group-hover:text-primary-300 transition-colors">
          <span>Explore</span>
          <svg
            className="w-4 h-4 group-hover:translate-x-1 transition-transform"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5l7 7-7 7"
            />
          </svg>
        </div>
      </div>

      {/* Bottom accent line */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-primary-500 to-accent-500 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left" />
    </div>
  );
}
