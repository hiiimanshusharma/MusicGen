"use client";

import { Suspense, useEffect, useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import {
  Heart,
  Gem,
  Cake,
  Users,
  HandHeart,
  Sparkle,
  PartyPopper,
  Briefcase,
  ArrowLeft,
  LogIn,
  Headphones,
  Music,
  Sparkles,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Navbar from "@/components/Navbar";
import SongForm, { SongFormData } from "@/components/SongForm";
import Footer from "@/components/Footer";
import { isAuthenticated, loginWithGoogle } from "@/services/auth";

/** Sample songs per category — swap in real CDN URLs as they become available */
const CATEGORY_SAMPLES: Record<string, { label: string; src: string }[]> = {
  "Romantic Moments": [
    { label: "Proposal Song — Acoustic", src: "/samples/proposal.mp3" },
    { label: "Anniversary — Bollywood", src: "/samples/anniversary.mp3" },
  ],
  "Wedding & Ceremonies": [
    { label: "Wedding First Dance — Classical", src: "/samples/wedding.mp3" },
    { label: "Sangeet Song — Bollywood", src: "/samples/sangeet.mp3" },
  ],
  "Birthdays & Celebrations": [
    { label: "Birthday Surprise — Pop", src: "/samples/birthday.mp3" },
    { label: "Milestone Birthday — EDM", src: "/samples/birthday2.mp3" },
  ],
  "Family Moments": [
    { label: "Mother Appreciation — Acoustic", src: "/samples/mother.mp3" },
    { label: "Father's Day — Folk", src: "/samples/father.mp3" },
  ],
  "Friendship & Social": [
    { label: "Friendship Song — Indie Pop", src: "/samples/friendship.mp3" },
    { label: "Farewell Song — Acoustic", src: "/samples/farewell.mp3" },
  ],
  "Emotional & Personal": [
    { label: "Healing — Acoustic Indie", src: "/samples/emotional.mp3" },
  ],
  "Fun & Creative": [
    { label: "Custom Rap — Hip-Hop", src: "/samples/rap.mp3" },
  ],
  "Business & Professional": [
    { label: "Team Tribute — Uplifting Pop", src: "/samples/corporate.mp3" },
  ],
};

/** Category → background image mapping for the left column */
const categoryBgMap: Record<string, string> = {
  "Romantic Moments": "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?q=80&w=2070",
  "Wedding & Ceremonies": "https://images.unsplash.com/photo-1519225421980-715cb0215aed?q=80&w=2070",
  "Birthdays & Celebrations": "https://images.unsplash.com/photo-1530103862676-de3c9de59a9e?q=80&w=2070",
  "Family Moments": "https://images.unsplash.com/photo-1511895426328-dc8714191300?q=80&w=2070",
  "Friendship & Social": "https://images.unsplash.com/photo-1529156069898-49953eb1f5bc?q=80&w=2070",
  "Emotional & Personal": "https://images.unsplash.com/photo-1493225457124-a1a2a5f5f4b4?q=80&w=2070",
  "Fun & Creative": "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2070",
  "Business & Professional": "https://images.unsplash.com/photo-1556761175-5973dc0f32d7?q=80&w=2070",
};

const SampleAudioPlayer = ({ title, genre, colorTheme }: { title: string, genre: string, colorTheme: string }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  
  return (
    <div className="flex items-center gap-4 bg-black/40 border border-white/20 p-4 rounded-2xl backdrop-blur-xl shadow-xl hover:bg-black/60 transition-colors">
      <button 
        onClick={() => setIsPlaying(!isPlaying)}
        className="w-12 h-12 rounded-full flex items-center justify-center hover:scale-105 transition-transform shadow-[0_0_15px_rgba(0,0,0,0.2)] bg-rose-600 text-white"
      >
        {isPlaying ? (
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M6 4h4v16H6zm8 0h4v16h-4z"/></svg>
        ) : (
          <svg className="w-5 h-5 ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
        )}
      </button>
      <div className="flex-1">
        <h4 className="text-white font-bold text-sm tracking-wide">{title}</h4>
        <p className="text-white/60 text-xs font-medium uppercase tracking-wider mt-0.5">{genre}</p>
      </div>
      <div className="hidden sm:block w-24 md:w-32 h-1.5 bg-white/10 rounded-full overflow-hidden">
        <div className={`h-full bg-rose-500 ${isPlaying ? 'w-2/3' : 'w-0'} transition-all duration-1000 ease-out`} />
      </div>
      <div className="text-xs text-white/50 font-mono">
        {isPlaying ? "0:45 / 2:30" : "0:00 / 2:30"}
      </div>
    </div>
  );
};

interface SubCategory {
  id: number;
  name: string;
}

interface Category {
  id: number;
  name: string;
  subcategories: SubCategory[];
}

/** SVG icon map */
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
 * Inner create page content — uses useSearchParams which requires Suspense.
 */
function CreateContent() {
  const searchParams = useSearchParams();
  const categoryIdParam = searchParams.get("category");
  const subcategoryIdParam = searchParams.get("subcategory");

  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(
    null
  );
  const [preSelectedSubId, setPreSelectedSubId] = useState<number | undefined>(
    undefined
  );
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const [pendingFormData, setPendingFormData] = useState<SongFormData | null>(
    null
  );

  useEffect(() => {
    fetch("/api/categories")
      .then((res) => res.json())
      .then((data) => {
        const cats: Category[] = data.categories;
        setCategories(cats);

        // If subcategory param is provided, find its parent category and pre-select
        if (subcategoryIdParam) {
          const subId = Number(subcategoryIdParam);
          for (const cat of cats) {
            if (cat.subcategories.find((s) => s.id === subId)) {
              setSelectedCategory(cat);
              setPreSelectedSubId(subId);
              break;
            }
          }
        } else if (categoryIdParam) {
          const found = cats.find(
            (c: Category) => c.id === Number(categoryIdParam)
          );
          if (found) setSelectedCategory(found);
        }
      })
      .catch(console.error);
  }, [categoryIdParam, subcategoryIdParam]);

  const proceedToPayment = useCallback((formData: SongFormData) => {
    // TODO: Integrate with Razorpay checkout and backend API
    console.log("Song form submitted:", formData);
  }, []);

  const handleSubmit = useCallback(
    (formData: SongFormData) => {
      // Per FR-010: Login → Payment → Generation
      if (!isAuthenticated()) {
        setPendingFormData(formData);
        setShowLoginPrompt(true);
        return;
      }
      proceedToPayment(formData);
    },
    [proceedToPayment]
  );

  const handleGoogleLogin = useCallback(async () => {
    try {
      // In production, this would use the Google Identity Services SDK
      // to get an ID token, then pass it to loginWithGoogle()
      // For now, simulate with a placeholder
      const idToken = "google-id-token-placeholder";
      await loginWithGoogle(idToken);

      // After login, proceed to payment with pending form data
      if (pendingFormData) {
        proceedToPayment(pendingFormData);
        setShowLoginPrompt(false);
      }
    } catch (error) {
      console.error("Login failed:", error);
      alert("Login failed. Please try again.");
    }
  }, [pendingFormData, proceedToPayment]);

  return (
    <div className="min-h-screen pt-20">
      {/* ── Google SSO Login Modal (FR-010) ───────────────── */}
      {showLoginPrompt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-surface-900 border border-surface-700 rounded-2xl p-8 max-w-md w-full mx-4 animate-fade-in">
            <div className="text-center">
              <div className="w-14 h-14 rounded-2xl bg-accent-500/10 flex items-center justify-center mx-auto mb-5">
                <LogIn
                  className="w-7 h-7 text-accent-500"
                  strokeWidth={1.5}
                />
              </div>
              <h2 className="text-xl font-display font-bold text-white mb-2">
                Sign in to continue
              </h2>
              <p className="text-surface-400 text-sm mb-6">
                We need your email to send you the song and order updates.
              </p>
              <button
                onClick={handleGoogleLogin}
                className="w-full flex items-center justify-center gap-3 px-6 py-3.5 rounded-xl bg-white text-gray-800 font-semibold text-sm hover:bg-gray-100 transition-colors duration-200 cursor-pointer mb-3"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                Continue with Google
              </button>
              <button
                onClick={() => setShowLoginPrompt(false)}
                className="text-sm text-surface-400 hover:text-surface-200 transition-colors duration-200 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {!selectedCategory ? (
        /* Category selection — shown only when no category/subcategory param */
        <div className="max-w-4xl mx-auto pt-10 pb-16 px-4">
          <div className="text-center mb-12">
            <h1 className="text-3xl sm:text-4xl font-display font-bold text-white mb-4 tracking-tight">
              Choose a <span className="gradient-text">Category</span>
            </h1>
            <p className="text-surface-400">
              Pick the occasion for your custom song
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {categories.map((cat) => {
              const Icon = iconMap[cat.name] || Music;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat)}
                  className="glass rounded-2xl p-6 text-left card-hover group cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-xl bg-accent-500/10 flex items-center justify-center mb-3">
                    <Icon
                      className="w-5 h-5 text-accent-500"
                      strokeWidth={1.5}
                    />
                  </div>
                  <h3 className="font-semibold text-white text-sm mb-1">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-surface-400">
                    {cat.subcategories.length} occasions
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        /* ── ELEGANT CINEMATIC LAYOUT (Option 3 Finalized) ── */
        <div className="relative min-h-screen flex flex-col overflow-x-hidden">
          
          {/* Global Background Image & Gradients */}
          <div className="fixed inset-0 z-0 pointer-events-none">
            <div
              className="absolute inset-0 bg-cover bg-center blur-sm scale-105"
              style={{
                backgroundImage: `url(${categoryBgMap[selectedCategory.name] || "/tiles/cat-romantic.png"})`,
              }}
            />
            <div className="absolute inset-0 bg-black/50" />
            <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/40 to-black/90" />
          </div>

          {/* Space-Optimized Header */}
          <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-8 pt-24 pb-6">
            <div className="flex flex-col lg:flex-row items-start lg:items-end justify-between gap-8">
              
              {/* Minimal Title & Back Button */}
              <div>
                <button
                  onClick={() => {
                    setSelectedCategory(null);
                    setPreSelectedSubId(undefined);
                  }}
                  className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-white/50 hover:text-white transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Change Category
                </button>
                <h1 className="text-4xl sm:text-5xl font-display font-bold text-white tracking-tight drop-shadow-xl">
                  {selectedCategory.name}
                </h1>
              </div>

              {/* Horizontal Inspiration Playlist */}
              <div className="w-full lg:w-auto flex flex-col sm:flex-row gap-4">
                {CATEGORY_SAMPLES[selectedCategory.name]?.length > 0 && (
                  <>
                    {CATEGORY_SAMPLES[selectedCategory.name].map((s) => (
                      <SampleAudioPlayer 
                        key={s.src} 
                        title={s.label.split(' — ')[0]} 
                        genre={s.label.split(' — ')[1] || 'Acoustic'} 
                        colorTheme="rose" 
                      />
                    ))}
                  </>
                )}
              </div>

            </div>
          </div>

          {/* Bottom Half: Multi-column Form */}
          <div className="relative z-20 w-full max-w-7xl mx-auto px-4 sm:px-8 pb-32">
            <div>
              <SongForm
                subcategories={selectedCategory.subcategories}
                categoryName={selectedCategory.name}
                preSelectedSubcategoryId={preSelectedSubId}
                onSubmit={handleSubmit}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Song creation page (T042).
 * Integrates SongForm with category context from URL params.
 * Wrapped in Suspense boundary for useSearchParams.
 */
export default function CreatePage() {
  return (
    <main className="bg-surface-950 text-white min-h-screen">
      <Navbar />
      <Suspense
        fallback={
          <div className="pt-24 pb-16 px-4 text-center">
            <div className="animate-pulse-slow text-surface-400">
              Loading...
            </div>
          </div>
        }
      >
        <CreateContent />
      </Suspense>
      <Footer />
    </main>
  );
}
