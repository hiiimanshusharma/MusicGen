"use client";

import CategoryCard from "./CategoryCard";

interface Category {
  id: number;
  name: string;
  illustration_url?: string;
  sample_song_url?: string;
  subcategories: { id: number; name: string }[];
}

interface CategoryBucketProps {
  categories: Category[];
  onCategoryClick?: (category: Category) => void;
}

/**
 * Netflix-style horizontal scrolling category bucket row (FR-001).
 * Displays all 8 category buckets in a scrollable row.
 */
export default function CategoryBucket({
  categories,
  onCategoryClick,
}: CategoryBucketProps) {
  return (
    <section id="categories" className="py-20 bg-surface-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-display font-bold text-white mb-4 tracking-tight">
            Choose Your <span className="gradient-text">Moment</span>
          </h2>
          <p className="text-surface-400 text-lg max-w-2xl mx-auto">
            Browse through our collection of song categories — from romantic
            proposals to corporate anthems, we&apos;ve got every occasion covered.
          </p>
        </div>

        {/* Horizontal scrolling cards */}
        <div className="flex gap-6 overflow-x-auto pb-4 category-scroll snap-x snap-mandatory">
          {categories.map((category) => (
            <div key={category.id} className="snap-start">
              <CategoryCard
                name={category.name}
                illustrationUrl={category.illustration_url}
                sampleSongUrl={category.sample_song_url}
                subcategoryCount={category.subcategories.length}
                onClick={() => onCategoryClick?.(category)}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
