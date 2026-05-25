"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Target,
  PenLine,
  Sparkles,
  Music,
  Star,
  Check,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import CategoryBrowser from "@/components/CategoryBrowser";
import Footer from "@/components/Footer";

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

/**
 * Popular occasions with curated background images.
 * Ordered by commercial potential (highest first).
 */
const POPULAR_OCCASIONS = [
  { subId: 1, label: "Proposal / Love Confession", image: "/tiles/proposal.png" },
  { subId: 25, label: "Birthday Song", image: "/tiles/birthday.png" },
  { subId: 21, label: "Wedding First Dance", image: "/tiles/wedding.png" },
  { subId: 4, label: "Relationship Anniversary", image: "/tiles/anniversary.png" },
  { subId: 2, label: "Love Song", image: "/tiles/friendship.png" },
  { subId: 34, label: "Mother Appreciation", image: "/tiles/mother.png" },
  { subId: 39, label: "Rap (Male Chorus)", image: "/tiles/rap.png" },
  { subId: 22, label: "Reception Entry", image: "/tiles/farewell.png" },
];

const STEPS = [
  {
    step: "01",
    icon: Target,
    title: "Choose Your Moment",
    desc: "Pick from 70+ occasions across 8 categories — weddings, birthdays, friendships, and more.",
  },
  {
    step: "02",
    icon: PenLine,
    title: "Tell Us Your Story",
    desc: "Share names, memories, inside jokes, and special moments. The more detail, the better your song!",
  },
  {
    step: "03",
    icon: Sparkles,
    title: "We Write Your Lyrics",
    desc: "Your story is transformed into poetic, heartfelt lyrics. Review, edit, or regenerate until they're perfect.",
  },
  {
    step: "04",
    icon: Music,
    title: "Your Song Is Created",
    desc: "Choose from 2 professionally produced versions. Download your MP3 — it's yours forever.",
  },
];

const TESTIMONIALS = [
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
];

const PLANS = [
  { length: "Up to 1 min", price: "₹999", popular: false },
  { length: "Up to 2 min", price: "₹1,499", popular: true },
  { length: "Up to 3 min", price: "₹1,999", popular: false },
];

const PLAN_FEATURES = [
  "2 professionally produced versions",
  "3 free lyric regenerations",
  "MP3 download",
  "Full ownership rights",
  "6 language options",
];

/**
 * Homepage assembly (FR-001, FR-003).
 * Sections: Hero, Popular Occasions (Netflix tiles), How It Works, Category Browser, Testimonials, Pricing, Footer.
 */
export default function Home() {
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    fetch("/api/categories")
      .then((res) => res.json())
      .then((data) => setCategories(data.categories))
      .catch(console.error);
  }, []);

  // Resolve parent categoryId for each popular occasion
  const resolvedPopular = POPULAR_OCCASIONS.map((p) => {
    for (const cat of categories) {
      if (cat.subcategories.find((s) => s.id === p.subId)) {
        return { ...p, categoryId: cat.id };
      }
    }
    return { ...p, categoryId: 1 };
  });

  return (
    <main className="bg-surface-950 text-white min-h-screen">
      <Navbar />

      {/* Hero Section */}
      <Hero popularOccasions={resolvedPopular} />



      {/* How It Works (FR-001: 4 steps) */}
      <section id="how-it-works" className="py-24 bg-surface-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-white mb-4 tracking-tight">
              How It <span className="gradient-text">Works</span>
            </h2>
            <p className="text-surface-400 text-lg max-w-2xl mx-auto">
              Creating your custom song is as easy as 1-2-3-4.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="relative group">
                  <div className="glass rounded-2xl p-6 h-full card-hover">
                    <div className="text-xs font-mono text-accent-500 mb-4 tracking-wider">
                      STEP {item.step}
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-accent-500/10 flex items-center justify-center mb-4">
                      <Icon className="w-5 h-5 text-accent-500" strokeWidth={1.5} />
                    </div>
                    <h3 className="text-base font-semibold text-white mb-2">
                      {item.title}
                    </h3>
                    <p className="text-sm text-surface-400 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Category Browser — Netflix-style split panel (FR-004) */}
      <CategoryBrowser
        categories={categories}
        onSubcategoryClick={(sub, cat) => {
          window.location.href = `/create?subcategory=${sub.id}&category=${cat.id}`;
        }}
      />

      {/* Testimonials (FR-003) */}
      <section className="py-24 bg-surface-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-white mb-4 tracking-tight">
              What People Are <span className="gradient-text">Saying</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((testimonial, i) => (
              <div key={i} className="glass rounded-2xl p-6 card-hover">
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: testimonial.rating }).map((_, j) => (
                    <Star key={j} className="w-4 h-4 text-accent-500 fill-accent-500" />
                  ))}
                </div>
                <p className="text-surface-300 text-sm mb-5 leading-relaxed">
                  &ldquo;{testimonial.text}&rdquo;
                </p>
                <div>
                  <p className="text-white font-medium text-sm">{testimonial.name}</p>
                  <p className="text-surface-400 text-xs mt-0.5">{testimonial.role}</p>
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
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-white mb-4 tracking-tight">
              Simple <span className="gradient-text">Pricing</span>
            </h2>
            <p className="text-surface-400 text-lg">One song. Full ownership. Forever yours.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {PLANS.map((plan) => (
              <div
                key={plan.length}
                className={`rounded-2xl p-8 text-center card-hover relative ${
                  plan.popular ? "bg-surface-800 border border-accent-500/30" : "glass"
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-accent-500 rounded-full text-xs font-semibold text-surface-950">
                    Most Popular
                  </div>
                )}
                <h3 className="text-lg font-display font-semibold text-white mb-2">{plan.length}</h3>
                <div className="text-4xl font-bold text-white mb-6">{plan.price}</div>
                <ul className="text-sm text-surface-300 space-y-3 mb-8 text-left">
                  {PLAN_FEATURES.map((feature) => (
                    <li key={feature} className="flex items-center gap-2.5">
                      <Check className="w-4 h-4 text-accent-500 flex-shrink-0" strokeWidth={2} />
                      {feature}
                    </li>
                  ))}
                </ul>
                <a
                  href="#categories"
                  className={`block w-full py-3 rounded-full font-semibold text-center transition-all cursor-pointer ${
                    plan.popular ? "btn-accent" : "btn-ghost"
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
