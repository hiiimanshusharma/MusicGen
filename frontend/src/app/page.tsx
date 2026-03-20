"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import CategoryBucket from "@/components/CategoryBucket";
import Footer from "@/components/Footer";

interface Category {
  id: number;
  name: string;
  illustration_url?: string;
  sample_song_url?: string;
  subcategories: { id: number; name: string }[];
}

/**
 * Homepage assembly (FR-001, FR-003).
 * Sections: Hero, How It Works, Category Buckets, Sample Songs, Testimonials, Pricing, Footer.
 */
export default function Home() {
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    fetch("/api/categories")
      .then((res) => res.json())
      .then((data) => setCategories(data.categories))
      .catch(console.error);
  }, []);

  return (
    <main className="bg-surface-950 text-white min-h-screen">
      <Navbar />

      {/* Hero Section */}
      <Hero />

      {/* How It Works (FR-001: 4 steps) */}
      <section id="how-it-works" className="py-24 bg-surface-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-white mb-4">
              How It <span className="gradient-text">Works</span>
            </h2>
            <p className="text-surface-200 text-lg max-w-2xl mx-auto">
              Creating your custom song is as easy as 1-2-3-4.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              {
                step: "01",
                icon: "🎯",
                title: "Choose Your Moment",
                desc: "Pick from 70+ occasions across 8 categories — weddings, birthdays, friendships, and more.",
              },
              {
                step: "02",
                icon: "📝",
                title: "Tell Us Your Story",
                desc: "Share names, memories, inside jokes, and special moments. The more detail, the better your song!",
              },
              {
                step: "03",
                icon: "✍️",
                title: "AI Writes Your Lyrics",
                desc: "Our AI transforms your story into poetic lyrics. Review, edit, or regenerate until they're perfect.",
              },
              {
                step: "04",
                icon: "🎵",
                title: "Your Song Is Created",
                desc: "Choose from 2 professionally produced versions. Download your MP3 — it's yours forever.",
              },
            ].map((item) => (
              <div key={item.step} className="relative group">
                <div className="glass rounded-2xl p-6 h-full card-hover">
                  <div className="text-xs font-mono text-primary-400 mb-4">
                    STEP {item.step}
                  </div>
                  <div className="text-3xl mb-4">{item.icon}</div>
                  <h3 className="text-lg font-display font-semibold text-white mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-surface-200">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Category Buckets (FR-004) */}
      <CategoryBucket
        categories={categories}
        onCategoryClick={(cat) => {
          window.location.href = `/create?category=${cat.id}`;
        }}
      />

      {/* Testimonials (FR-003) */}
      <section className="py-24 bg-surface-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-white mb-4">
              What People Are <span className="gradient-text">Saying</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                name: "Priya S.",
                role: "Bride",
                text: "The proposal song my fiancé created for me was the most beautiful surprise. I still play it every day!",
                rating: 5,
              },
              {
                name: "Rahul M.",
                role: "Birthday Surprise",
                text: "My mom cried happy tears when she heard the birthday song with all our family memories in the lyrics. Incredible.",
                rating: 5,
              },
              {
                name: "Ananya K.",
                role: "Best Friend",
                text: "We got a friendship song made for our squad. The inside jokes in the lyrics were spot on. 10/10!",
                rating: 5,
              },
            ].map((testimonial, i) => (
              <div key={i} className="glass rounded-2xl p-6 card-hover">
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: testimonial.rating }).map((_, j) => (
                    <span key={j} className="text-yellow-400">★</span>
                  ))}
                </div>
                <p className="text-surface-200 text-sm mb-4 italic">
                  &ldquo;{testimonial.text}&rdquo;
                </p>
                <div>
                  <p className="text-white font-semibold text-sm">
                    {testimonial.name}
                  </p>
                  <p className="text-surface-200 text-xs">{testimonial.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section (FR-012) */}
      <section id="pricing" className="py-24 bg-surface-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-white mb-4">
              Simple <span className="gradient-text">Pricing</span>
            </h2>
            <p className="text-surface-200 text-lg">
              One song. Full ownership. Forever yours.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {[
              { length: "Up to 1 min", price: "₹999", popular: false },
              { length: "Up to 2 min", price: "₹1,499", popular: true },
              { length: "Up to 3 min", price: "₹1,999", popular: false },
            ].map((plan) => (
              <div
                key={plan.length}
                className={`rounded-2xl p-8 text-center card-hover relative ${
                  plan.popular
                    ? "bg-gradient-to-b from-primary-900/50 to-surface-900 border-2 border-primary-500/50"
                    : "glass"
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-primary-600 rounded-full text-xs font-semibold text-white">
                    Most Popular
                  </div>
                )}
                <h3 className="text-lg font-display font-semibold text-white mb-2">
                  {plan.length}
                </h3>
                <div className="text-4xl font-bold text-white mb-6">
                  {plan.price}
                </div>
                <ul className="text-sm text-surface-200 space-y-3 mb-8 text-left">
                  <li className="flex items-center gap-2">
                    <span className="text-green-400">✓</span> 2 AI-generated versions
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-400">✓</span> 3 free lyric regenerations
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-400">✓</span> MP3 download
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-400">✓</span> Full ownership rights
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-400">✓</span> 6 language options
                  </li>
                </ul>
                <a
                  href="/create"
                  className={`block w-full py-3 rounded-full font-semibold text-center transition-all ${
                    plan.popular
                      ? "btn-shimmer text-white"
                      : "bg-surface-700 text-white hover:bg-surface-600"
                  }`}
                >
                  Create Your Song
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <Footer />
    </main>
  );
}
