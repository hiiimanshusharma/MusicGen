"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import SongForm from "@/components/SongForm";
import Footer from "@/components/Footer";

interface SubCategory {
  id: number;
  name: string;
}

interface Category {
  id: number;
  name: string;
  subcategories: SubCategory[];
}

/**
 * Song creation page (T042).
 * Integrates SongForm with category context from URL params.
 */
export default function CreatePage() {
  const searchParams = useSearchParams();
  const categoryId = searchParams.get("category");

  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    fetch("/api/categories")
      .then((res) => res.json())
      .then((data) => {
        setCategories(data.categories);
        if (categoryId) {
          const found = data.categories.find(
            (c: Category) => c.id === Number(categoryId)
          );
          if (found) setSelectedCategory(found);
        }
      })
      .catch(console.error);
  }, [categoryId]);

  const handleSubmit = async (formData: Record<string, unknown>) => {
    // TODO: Integrate with Razorpay checkout and backend API
    console.log("Song form submitted:", formData);
    setSubmitted(true);
  };

  return (
    <main className="bg-surface-950 text-white min-h-screen">
      <Navbar />

      <div className="pt-24 pb-16 px-4">
        {!selectedCategory ? (
          /* Category selection */
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h1 className="text-3xl sm:text-4xl font-display font-bold text-white mb-4">
                Choose a <span className="gradient-text">Category</span>
              </h1>
              <p className="text-surface-200">Pick the occasion for your custom song</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {categories.map((cat) => {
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
                return (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat)}
                    className="glass rounded-2xl p-6 text-left card-hover group"
                  >
                    <div className="text-3xl mb-3">{emojiMap[cat.name] || "🎵"}</div>
                    <h3 className="font-display font-semibold text-white text-sm mb-1">{cat.name}</h3>
                    <p className="text-xs text-surface-200">{cat.subcategories.length} occasions</p>
                  </button>
                );
              })}
            </div>
          </div>
        ) : submitted ? (
          /* Success state */
          <div className="max-w-lg mx-auto text-center py-20 animate-fade-in">
            <div className="text-6xl mb-6">🎵</div>
            <h2 className="text-2xl font-display font-bold text-white mb-4">
              Redirecting to Payment...
            </h2>
            <p className="text-surface-200">
              You'll be taken to the secure Razorpay checkout to complete your order.
            </p>
          </div>
        ) : (
          /* Song form */
          <div className="animate-fade-in">
            <div className="text-center mb-8">
              <button
                onClick={() => setSelectedCategory(null)}
                className="text-sm text-surface-200 hover:text-white mb-4 inline-block"
              >
                ← Change category
              </button>
              <h1 className="text-2xl font-display font-bold text-white">
                {selectedCategory.name}
              </h1>
            </div>

            <SongForm
              subcategories={selectedCategory.subcategories}
              categoryName={selectedCategory.name}
              onSubmit={handleSubmit as (data: Record<string, unknown>) => void}
            />
          </div>
        )}
      </div>

      <Footer />
    </main>
  );
}
