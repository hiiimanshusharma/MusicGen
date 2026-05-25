"use client";

import { useState } from "react";
import { User, BookOpen, Music2, ChevronDown } from "lucide-react";

interface SubCategory {
  id: number;
  name: string;
}

export interface SongFormData {
  subcategory_id: number;
  your_name: string;
  recipient_name: string;
  gender: string;
  relationship: string;
  occasion: string;
  where_played: string;
  story_input: string;
  include_rap: boolean;
  genre: string;
  singer_voice: string;
  language: string;
  song_length: string;
  reference_song_url: string;
}

interface SongFormProps {
  subcategories: SubCategory[];
  categoryName: string;
  preSelectedSubcategoryId?: number;
  onSubmit: (data: SongFormData) => void;
}

/** All available genres — order = display order in the chips row */
const ALL_GENRES = ["Pop", "Bollywood", "Acoustic", "Indie", "EDM", "Classical", "Folk", "R&B", "Hip-Hop"];

/**
 * Genres ordered by fit for each category.
 * First 3–4 are highlighted as "recommended"; rest still available.
 */
const CATEGORY_GENRES: Record<string, string[]> = {
  "Romantic Moments":       ["Acoustic", "Pop", "Bollywood", "Indie", "R&B", "Classical", "EDM", "Folk", "Hip-Hop"],
  "Wedding & Ceremonies":   ["Bollywood", "Classical", "Acoustic", "Pop", "Indie", "R&B", "Folk", "EDM", "Hip-Hop"],
  "Birthdays & Celebrations":["Pop", "Bollywood", "EDM", "Hip-Hop", "Acoustic", "R&B", "Indie", "Folk", "Classical"],
  "Family Moments":          ["Acoustic", "Folk", "Classical", "Bollywood", "Pop", "Indie", "R&B", "EDM", "Hip-Hop"],
  "Friendship & Social":     ["Pop", "Indie", "Hip-Hop", "EDM", "R&B", "Bollywood", "Acoustic", "Folk", "Classical"],
  "Emotional & Personal":    ["Acoustic", "Indie", "Classical", "R&B", "Pop", "Folk", "Bollywood", "EDM", "Hip-Hop"],
  "Fun & Creative":          ["Hip-Hop", "EDM", "Pop", "R&B", "Indie", "Bollywood", "Acoustic", "Folk", "Classical"],
  "Business & Professional": ["Acoustic", "Pop", "Classical", "Indie", "R&B", "Bollywood", "Folk", "EDM", "Hip-Hop"],
};

/** Category-specific story prompt chips */
const CATEGORY_PROMPTS: Record<string, string[]> = {
  "Romantic Moments": [
    "How did you meet?",
    "The moment you knew it was love",
    "Your favourite trip together",
    "Inside jokes you share",
    "What makes them your person",
    "A memory you'll never forget",
  ],
  "Wedding & Ceremonies": [
    "How did the proposal happen?",
    "Your love story in a few sentences",
    "Favourite memory as a couple",
    "What do you love most about them?",
    "Dreams for your future together",
    "A funny moment from your journey",
  ],
  "Birthdays & Celebrations": [
    "Favourite birthday memory together",
    "What makes them so special?",
    "A funny story about them",
    "Their biggest passion or hobby",
    "How you celebrate together",
    "A wish or message for them",
  ],
  "Family Moments": [
    "A childhood memory with them",
    "What they've taught you",
    "A sacrifice they made for you",
    "Your favourite family tradition",
    "What makes them irreplaceable",
    "A message you've never said out loud",
  ],
  "Friendship & Social": [
    "How you became friends",
    "Funniest memory together",
    "Adventures you've shared",
    "Inside jokes or nicknames",
    "Why they're your best friend",
    "What you'd miss most about them",
  ],
  "Emotional & Personal": [
    "What you're feeling right now",
    "The journey that brought you here",
    "Someone who helped you through it",
    "A moment of healing or growth",
    "Words you want to express",
    "Your hope for the future",
  ],
  "Fun & Creative": [
    "The roast-worthy habit they have",
    "Funniest moment you've shared",
    "Their most iconic personality trait",
    "The meme that is their life",
    "Things only you two understand",
    "One wild story about them",
  ],
  "Business & Professional": [
    "Their biggest professional achievement",
    "What they brought to the team",
    "A work memory worth celebrating",
    "Their leadership style in a sentence",
    "Why they'll be missed",
    "A wish for their next chapter",
  ],
};

/** Fallback prompts if category not in map */
const DEFAULT_PROMPTS = [
  "How did you meet?",
  "Funny memories together",
  "Special trips or adventures",
  "Why they are special to you",
  "Inside jokes you share",
  "A moment you'll never forget",
];

const LANGUAGES = [
  { value: "english", label: "English" },
  { value: "hindi", label: "Hindi" },
  { value: "punjabi", label: "Punjabi" },
  { value: "tamil", label: "Tamil" },
  { value: "telugu", label: "Telugu" },
  { value: "spanish", label: "Spanish" },
];

const PRICING: Record<string, number> = {
  "1min": 999,
  "2min": 1499,
  "3min": 1999,
};

const INPUT_CLASS =
  "w-full px-4 py-3.5 bg-black/20 border border-white/10 rounded-xl text-white placeholder-white/40 focus:border-rose-400 focus:bg-black/40 focus:outline-none transition-all duration-300";

const LABEL_CLASS = "block text-xs font-medium text-rose-200/50 uppercase tracking-widest mb-3";

/** Section divider with icon + title */
function SectionHeader({
  icon: Icon,
  title,
  subtitle,
}: {
  icon: React.ElementType;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="flex items-start gap-3 mb-6">
      <div className="w-9 h-9 rounded-xl bg-rose-500/10 flex items-center justify-center shrink-0 mt-0.5">
        <Icon className="w-4.5 h-4.5 text-rose-400" strokeWidth={1.5} />
      </div>
      <div>
        <h3 className="text-base font-semibold text-white">{title}</h3>
        {subtitle && (
          <p className="text-xs text-surface-500 mt-0.5">{subtitle}</p>
        )}
      </div>
    </div>
  );
}

/**
 * Single-page song creation form (FR-006 to FR-009).
 * All inputs on one scrollable screen — no multi-step pagination.
 * Three visual sections: About the Person · Your Story · Song Style.
 */
export default function SongForm({
  subcategories,
  categoryName,
  preSelectedSubcategoryId,
  onSubmit,
}: SongFormProps) {
  // Pick genre list and prompts based on category
  const categoryGenres = CATEGORY_GENRES[categoryName] ?? ALL_GENRES;
  const storyPrompts   = CATEGORY_PROMPTS[categoryName] ?? DEFAULT_PROMPTS;
  // Recommend first 3 genres for this category
  const recommendedGenres = categoryGenres.slice(0, 3);

  const [form, setForm] = useState<SongFormData>({
    subcategory_id: preSelectedSubcategoryId || subcategories[0]?.id || 0,
    your_name: "",
    recipient_name: "",
    gender: "",
    relationship: "",
    occasion: "",
    where_played: "",
    story_input: "",
    include_rap: false,
    genre: "",
    singer_voice: "",
    language: "english",
    song_length: "2min",
    reference_song_url: "",
  });

  const update = (field: keyof SongFormData, value: string | boolean | number) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const canSubmit =
    form.your_name &&
    form.recipient_name &&
    form.gender &&
    form.relationship &&
    form.subcategory_id &&
    form.occasion &&
    form.story_input.length >= 20 &&
    form.singer_voice &&
    form.language &&
    form.song_length;

  const handleSubmit = () => {
    if (canSubmit) onSubmit(form);
  };

  return (
    <div className="w-full">

      {/* ── Occasion Selector (Lifted outside grid) ────────── */}
      <div className="flex justify-center mb-12">
        <div className="w-full max-w-sm">
          <label className="block text-xs font-semibold text-white/60 uppercase tracking-widest mb-3 text-center">
            Occasion in {categoryName}
          </label>
          <div className="relative">
            <select
              value={form.subcategory_id}
              onChange={(e) => update("subcategory_id", parseInt(e.target.value))}
              className="w-full px-6 py-4 rounded-full bg-black/30 border border-white/20 text-white font-medium text-center appearance-none focus:outline-none focus:border-rose-400 transition-all duration-300 backdrop-blur-xl shadow-xl cursor-pointer"
            >
              {subcategories.map((sub) => (
                <option key={sub.id} value={sub.id} className="text-black">
                  {sub.name}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-6 flex items-center text-white/50">
              <ChevronDown className="w-5 h-5" strokeWidth={2} />
            </div>
          </div>
        </div>
      </div>

      {/* ── 3-Column Glass Dashboard ──────────────────────── */}
      <div className="relative rounded-[2rem] bg-black/30 backdrop-blur-2xl border border-white/20 shadow-[0_30px_100px_rgba(0,0,0,0.6)] overflow-hidden p-8 sm:p-12">
        {/* Subtle Gradient Finish inside the Glass */}
        <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent pointer-events-none" />
        
        <div className="relative z-10 w-full grid grid-cols-1 lg:grid-cols-3 gap-8 xl:gap-12">

          {/* ── Section 1: About the Person ─────────────────────── */}
          <div className="space-y-6">
        <SectionHeader
          icon={User}
          title="About the Person"
          subtitle="Tell us who this song is for"
        />

        {/* Names — side by side */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={LABEL_CLASS}>Your Name</label>
            <input
              type="text"
              placeholder="Enter your name"
              value={form.your_name}
              onChange={(e) => update("your_name", e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Recipient&apos;s Name</label>
            <input
              type="text"
              placeholder="Who is this song for?"
              value={form.recipient_name}
              onChange={(e) => update("recipient_name", e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        {/* Gender */}
        <div>
          <label className={LABEL_CLASS}>Recipient&apos;s Gender</label>
          <div className="flex gap-3">
            {["Male", "Female", "Other"].map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => update("gender", g.toLowerCase())}
                className={`flex-1 py-3 rounded-full text-sm font-medium transition-all duration-300 cursor-pointer border ${
                  form.gender === g.toLowerCase()
                    ? "bg-rose-900/40 text-white border-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.3)]"
                    : "bg-transparent text-white/50 border-white/10 hover:border-rose-500/50 hover:text-white"
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        {/* Relationship */}
        <div>
          <label className={LABEL_CLASS}>Your Relationship</label>
          <input
            type="text"
            placeholder="e.g. Partner, Best Friend, Mother, Colleague"
            value={form.relationship}
            onChange={(e) => update("relationship", e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        {/* Occasion */}
        <div>
          <label className={LABEL_CLASS}>What&apos;s the occasion?</label>
          <input
            type="text"
            placeholder="e.g. 25th Wedding Anniversary, Surprise Birthday Party"
            value={form.occasion}
            onChange={(e) => update("occasion", e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        {/* Where played — optional */}
        <div>
          <label className={LABEL_CLASS}>
            Where will the song be played?{" "}
            <span className="text-surface-600">(optional)</span>
          </label>
          <input
            type="text"
            placeholder="e.g. Wedding reception, Instagram story, Birthday party"
            value={form.where_played}
            onChange={(e) => update("where_played", e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
      </div>

      {/* ── Section 2: Your Story ───────────────────────────── */}
      <div className="space-y-6">
        <SectionHeader
          icon={BookOpen}
          title="Your Story"
          subtitle="The more you share, the more personal your song will be"
        />

        {/* Prompt suggestions — category-specific */}
        <div className="flex flex-wrap gap-2">
          {storyPrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() =>
                update(
                  "story_input",
                  form.story_input +
                    (form.story_input ? "\n" : "") +
                    prompt +
                    " "
                )
              }
              className="px-3 py-1.5 rounded-full text-xs bg-transparent border border-white/10 text-white/50 hover:border-rose-500/50 hover:text-white transition-colors duration-200 cursor-pointer"
            >
              + {prompt}
            </button>
          ))}
        </div>

        <textarea
          rows={6}
          placeholder="Tell us everything! How you met, your favorite memories, what makes them special..."
          value={form.story_input}
          onChange={(e) => update("story_input", e.target.value)}
          className={`${INPUT_CLASS} resize-none`}
        />
        <p className="text-xs text-surface-500">
          {form.story_input.length} characters
          {form.story_input.length < 20 && " · Minimum 20 characters required"}
        </p>
      </div>

      {/* ── Section 3: Song Style ───────────────────────────── */}
      <div className="space-y-6">
        <SectionHeader
          icon={Music2}
          title="Song Style"
          subtitle="Customise how your song sounds"
        />

        {/* Include Rap */}
        <div>
          <label className={LABEL_CLASS}>Include a rap section?</label>
          <div className="flex gap-3">
            {[
              { label: "Yes, include rap", value: true },
              { label: "No rap", value: false },
            ].map((opt) => (
              <button
                key={String(opt.value)}
                type="button"
                onClick={() => update("include_rap", opt.value)}
                className={`flex-1 py-3 rounded-full text-sm font-medium transition-all duration-300 cursor-pointer border ${
                  form.include_rap === opt.value
                    ? "bg-rose-900/40 text-white border-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.3)]"
                    : "bg-transparent text-white/50 border-white/10 hover:border-rose-500/50 hover:text-white"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Genre */}
        <div>
          <label className={LABEL_CLASS}>
            Genre{" "}
            <span className="text-surface-600">(optional)</span>
            {" · "}
            <span className="text-accent-500/70 text-xs">✦ recommended for this occasion</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {categoryGenres.map((g) => {
              const isRecommended = recommendedGenres.includes(g);
              const isSelected = form.genre === g;
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() => update("genre", isSelected ? "" : g)}
                  className={`px-5 py-2.5 rounded-full text-sm font-medium transition-all duration-300 cursor-pointer relative border ${
                    isSelected
                      ? "bg-rose-900/40 text-white border-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.3)]"
                      : isRecommended
                      ? "bg-rose-900/20 text-rose-300 border-rose-500/30 hover:bg-rose-900/40"
                      : "bg-transparent text-white/50 border-white/10 hover:border-rose-500/50 hover:text-white"
                  }`}
                >
                  {g}
                  {isRecommended && !isSelected && (
                    <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-rose-500" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Singer Voice */}
        <div>
          <label className={LABEL_CLASS}>Singer Voice</label>
          <div className="flex gap-3">
            {["Male", "Female", "Duet"].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => update("singer_voice", v.toLowerCase())}
                className={`flex-1 py-3 rounded-full text-sm font-medium transition-all duration-300 cursor-pointer border ${
                  form.singer_voice === v.toLowerCase()
                    ? "bg-rose-900/40 text-white border-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.3)]"
                    : "bg-transparent text-white/50 border-white/10 hover:border-rose-500/50 hover:text-white"
                }`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>

        {/* Language */}
        <div>
          <label className={LABEL_CLASS}>Language</label>
          <div className="flex flex-wrap gap-2">
            {LANGUAGES.map((lang) => (
              <button
                key={lang.value}
                type="button"
                onClick={() => update("language", lang.value)}
                className={`px-5 py-2.5 rounded-full text-sm font-medium transition-all duration-300 cursor-pointer border ${
                  form.language === lang.value
                    ? "bg-rose-900/40 text-white border-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.3)]"
                    : "bg-transparent text-white/50 border-white/10 hover:border-rose-500/50 hover:text-white"
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>
        </div>

        {/* Song Length + Pricing */}
        <div>
          <label className={LABEL_CLASS}>Song Length</label>
          <div className="grid grid-cols-3 gap-3">
            {[
              { value: "1min", label: "Up to 1 min" },
              { value: "2min", label: "Up to 2 min" },
              { value: "3min", label: "Up to 3 min" },
            ].map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => update("song_length", opt.value)}
                className={`py-4 rounded-full text-center transition-all duration-300 cursor-pointer border ${
                  form.song_length === opt.value
                    ? "bg-rose-900/40 text-white border border-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.3)] border-accent-500 shadow-[0_0_30px_rgba(var(--accent-500),0.4)]"
                    : "bg-transparent text-white/50 border-white/10 hover:border-rose-500/50 hover:text-white"
                }`}
              >
                <div className="text-sm font-medium">{opt.label}</div>
                <div
                  className={`text-lg font-bold mt-1 ${
                    form.song_length === opt.value
                      ? "text-surface-950"
                      : "text-rose-400"
                  }`}
                >
                  ₹{PRICING[opt.value].toLocaleString("en-IN")}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Reference Song — optional */}
        <div>
          <label className={LABEL_CLASS}>
            Reference Song URL{" "}
            <span className="text-surface-600">(optional)</span>
          </label>
          <input
            type="url"
            placeholder="Paste a YouTube or Spotify link for style reference"
            value={form.reference_song_url}
            onChange={(e) => update("reference_song_url", e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
      </div>

      {/* ── Submit CTA (Moved into 3rd column bottom) ── */}
      <div className="mt-auto pt-8 flex flex-col justify-end">
        <button
          onClick={handleSubmit}
          disabled={!canSubmit}
          className={`w-full py-4.5 rounded-full text-base font-semibold transition-all duration-300 border ${
            canSubmit
              ? "bg-white border-white text-black hover:bg-zinc-200 shadow-[0_0_30px_rgba(255,255,255,0.2)]"
              : "bg-white/5 border-white/10 text-white/30 cursor-not-allowed"
          }`}
        >
          {canSubmit
            ? `Pay ₹${PRICING[form.song_length].toLocaleString("en-IN")} & Create My Song →`
            : "Complete the form above to continue"}
        </button>
        <p className="text-center text-xs text-surface-600 mt-3">
          Secure payment via Razorpay · Your song will be delivered to your email
        </p>
      </div>

      </div>
      </div>
    </div>
  );
}
