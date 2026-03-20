"use client";

import { useState } from "react";

interface SubCategory {
  id: number;
  name: string;
}

interface SongFormData {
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
  onSubmit: (data: SongFormData) => void;
}

const GENRES = ["Pop", "Bollywood", "Acoustic", "Indie", "EDM", "Classical", "Folk"];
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

const STORY_PROMPTS = [
  "How did you meet?",
  "Funny memories together",
  "Special trips or adventures",
  "Why they are special to you",
  "Inside jokes you share",
  "A moment you'll never forget",
];

/**
 * Multi-step song creation form (FR-006 to FR-009).
 * Steps: Basic Details → Event Context → Story Input → Song Config
 */
export default function SongForm({ subcategories, categoryName, onSubmit }: SongFormProps) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<SongFormData>({
    subcategory_id: subcategories[0]?.id || 0,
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

  const canNext = () => {
    switch (step) {
      case 1: return form.your_name && form.recipient_name && form.gender && form.relationship && form.subcategory_id;
      case 2: return form.occasion;
      case 3: return form.story_input.length >= 20;
      case 4: return form.singer_voice && form.language && form.song_length;
      default: return false;
    }
  };

  const handleSubmit = () => {
    if (step < 4) { setStep(step + 1); return; }
    onSubmit(form);
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Progress bar */}
      <div className="flex items-center gap-2 mb-8">
        {[1, 2, 3, 4].map((s) => (
          <div key={s} className="flex-1 flex items-center gap-2">
            <div className={`h-1.5 flex-1 rounded-full transition-colors ${s <= step ? "bg-gradient-to-r from-primary-500 to-accent-500" : "bg-surface-700"}`} />
          </div>
        ))}
      </div>

      {/* Step labels */}
      <div className="flex justify-between text-xs text-surface-200 mb-8">
        <span className={step >= 1 ? "text-primary-400" : ""}>Basic Details</span>
        <span className={step >= 2 ? "text-primary-400" : ""}>Event Context</span>
        <span className={step >= 3 ? "text-primary-400" : ""}>Your Story</span>
        <span className={step >= 4 ? "text-primary-400" : ""}>Song Config</span>
      </div>

      {/* Step 1: Basic Details (FR-006) */}
      {step === 1 && (
        <div className="space-y-6 animate-fade-in">
          <h2 className="text-2xl font-display font-bold text-white">
            Tell us about the <span className="gradient-text">people</span>
          </h2>

          {/* Sub-category */}
          <div>
            <label className="block text-sm text-surface-200 mb-2">Occasion in {categoryName}</label>
            <select
              value={form.subcategory_id}
              onChange={(e) => update("subcategory_id", Number(e.target.value))}
              className="w-full px-4 py-3 rounded-xl bg-surface-800 border border-surface-700 text-white focus:border-primary-500 focus:outline-none transition-colors"
            >
              {subcategories.map((sub) => (
                <option key={sub.id} value={sub.id}>{sub.name}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-surface-200 mb-2">Your Name</label>
              <input
                type="text"
                placeholder="Enter your name"
                value={form.your_name}
                onChange={(e) => update("your_name", e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-surface-800 border border-surface-700 text-white placeholder-surface-200 focus:border-primary-500 focus:outline-none transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm text-surface-200 mb-2">Recipient Name</label>
              <input
                type="text"
                placeholder="Who is this song for?"
                value={form.recipient_name}
                onChange={(e) => update("recipient_name", e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-surface-800 border border-surface-700 text-white placeholder-surface-200 focus:border-primary-500 focus:outline-none transition-colors"
              />
            </div>
          </div>

          {/* Gender */}
          <div>
            <label className="block text-sm text-surface-200 mb-2">Recipient&apos;s Gender</label>
            <div className="flex gap-3">
              {["Male", "Female", "Other"].map((g) => (
                <button
                  key={g}
                  onClick={() => update("gender", g.toLowerCase())}
                  className={`flex-1 py-3 rounded-xl text-sm font-medium transition-all ${
                    form.gender === g.toLowerCase()
                      ? "bg-primary-600 text-white"
                      : "bg-surface-800 text-surface-200 hover:bg-surface-700"
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          {/* Relationship */}
          <div>
            <label className="block text-sm text-surface-200 mb-2">Your Relationship</label>
            <input
              type="text"
              placeholder="e.g. Partner, Best Friend, Mother, Colleague"
              value={form.relationship}
              onChange={(e) => update("relationship", e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-surface-800 border border-surface-700 text-white placeholder-surface-200 focus:border-primary-500 focus:outline-none transition-colors"
            />
          </div>
        </div>
      )}

      {/* Step 2: Event Context (FR-007) */}
      {step === 2 && (
        <div className="space-y-6 animate-fade-in">
          <h2 className="text-2xl font-display font-bold text-white">
            About the <span className="gradient-text">occasion</span>
          </h2>

          <div>
            <label className="block text-sm text-surface-200 mb-2">What&apos;s the occasion?</label>
            <input
              type="text"
              placeholder="e.g. 25th Wedding Anniversary, Surprise Birthday Party"
              value={form.occasion}
              onChange={(e) => update("occasion", e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-surface-800 border border-surface-700 text-white placeholder-surface-200 focus:border-primary-500 focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm text-surface-200 mb-2">Where will the song be played? <span className="text-surface-700">(optional)</span></label>
            <input
              type="text"
              placeholder="e.g. Wedding reception, Instagram story, Birthday party"
              value={form.where_played}
              onChange={(e) => update("where_played", e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-surface-800 border border-surface-700 text-white placeholder-surface-200 focus:border-primary-500 focus:outline-none transition-colors"
            />
          </div>
        </div>
      )}

      {/* Step 3: Story Input (FR-008) */}
      {step === 3 && (
        <div className="space-y-6 animate-fade-in">
          <h2 className="text-2xl font-display font-bold text-white">
            Share your <span className="gradient-text">story</span>
          </h2>
          <p className="text-surface-200 text-sm">
            The more details you share, the more personal your song will be! Include memories, inside jokes, and special moments.
          </p>

          {/* Prompt suggestions */}
          <div className="flex flex-wrap gap-2">
            {STORY_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                onClick={() => update("story_input", form.story_input + (form.story_input ? "\n" : "") + prompt + " ")}
                className="px-3 py-1.5 rounded-full text-xs bg-surface-800 text-surface-200 hover:bg-primary-900/30 hover:text-primary-400 transition-colors"
              >
                {prompt}
              </button>
            ))}
          </div>

          <textarea
            rows={8}
            placeholder="Tell us everything! How you met, your favorite memories, what makes them special..."
            value={form.story_input}
            onChange={(e) => update("story_input", e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-surface-800 border border-surface-700 text-white placeholder-surface-200 focus:border-primary-500 focus:outline-none transition-colors resize-none"
          />
          <p className="text-xs text-surface-200">
            {form.story_input.length} characters {form.story_input.length < 20 && "• Minimum 20 characters"}
          </p>
        </div>
      )}

      {/* Step 4: Song Configuration (FR-009) */}
      {step === 4 && (
        <div className="space-y-6 animate-fade-in">
          <h2 className="text-2xl font-display font-bold text-white">
            Configure your <span className="gradient-text">song</span>
          </h2>

          {/* Rap Decision — MANDATORY */}
          <div>
            <label className="block text-sm text-surface-200 mb-2">Include a rap section? <span className="text-accent-400">*Required</span></label>
            <div className="flex gap-3">
              {[
                { label: "Yes, Include Rap 🎤", value: true },
                { label: "No Rap", value: false },
              ].map((opt) => (
                <button
                  key={String(opt.value)}
                  onClick={() => update("include_rap", opt.value)}
                  className={`flex-1 py-3 rounded-xl text-sm font-medium transition-all ${
                    form.include_rap === opt.value
                      ? "bg-primary-600 text-white"
                      : "bg-surface-800 text-surface-200 hover:bg-surface-700"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Genre — Optional */}
          <div>
            <label className="block text-sm text-surface-200 mb-2">Genre <span className="text-surface-700">(optional)</span></label>
            <div className="flex flex-wrap gap-2">
              {GENRES.map((g) => (
                <button
                  key={g}
                  onClick={() => update("genre", form.genre === g ? "" : g)}
                  className={`px-4 py-2 rounded-full text-sm transition-all ${
                    form.genre === g
                      ? "bg-accent-600 text-white"
                      : "bg-surface-800 text-surface-200 hover:bg-surface-700"
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          {/* Singer Voice */}
          <div>
            <label className="block text-sm text-surface-200 mb-2">Singer Voice</label>
            <div className="flex gap-3">
              {["Male", "Female", "Duet"].map((v) => (
                <button
                  key={v}
                  onClick={() => update("singer_voice", v.toLowerCase())}
                  className={`flex-1 py-3 rounded-xl text-sm font-medium transition-all ${
                    form.singer_voice === v.toLowerCase()
                      ? "bg-primary-600 text-white"
                      : "bg-surface-800 text-surface-200 hover:bg-surface-700"
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          {/* Language */}
          <div>
            <label className="block text-sm text-surface-200 mb-2">Language</label>
            <div className="flex flex-wrap gap-2">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.value}
                  onClick={() => update("language", lang.value)}
                  className={`px-4 py-2 rounded-full text-sm transition-all ${
                    form.language === lang.value
                      ? "bg-primary-600 text-white"
                      : "bg-surface-800 text-surface-200 hover:bg-surface-700"
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          </div>

          {/* Song Length + Dynamic Pricing (FR-012) */}
          <div>
            <label className="block text-sm text-surface-200 mb-2">Song Length</label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { value: "1min", label: "Up to 1 min" },
                { value: "2min", label: "Up to 2 min" },
                { value: "3min", label: "Up to 3 min" },
              ].map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => update("song_length", opt.value)}
                  className={`py-4 rounded-xl text-center transition-all ${
                    form.song_length === opt.value
                      ? "bg-primary-600 text-white ring-2 ring-primary-400"
                      : "bg-surface-800 text-surface-200 hover:bg-surface-700"
                  }`}
                >
                  <div className="text-sm font-medium">{opt.label}</div>
                  <div className={`text-lg font-bold mt-1 ${form.song_length === opt.value ? "text-white" : "gradient-text"}`}>
                    ₹{PRICING[opt.value].toLocaleString("en-IN")}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Reference Song — Optional */}
          <div>
            <label className="block text-sm text-surface-200 mb-2">Reference Song URL <span className="text-surface-700">(optional)</span></label>
            <input
              type="url"
              placeholder="Paste a YouTube or Spotify link for style reference"
              value={form.reference_song_url}
              onChange={(e) => update("reference_song_url", e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-surface-800 border border-surface-700 text-white placeholder-surface-200 focus:border-primary-500 focus:outline-none transition-colors"
            />
          </div>
        </div>
      )}

      {/* Navigation buttons */}
      <div className="flex justify-between mt-10">
        {step > 1 ? (
          <button
            onClick={() => setStep(step - 1)}
            className="px-6 py-3 rounded-full bg-surface-800 text-surface-200 hover:bg-surface-700 transition-colors text-sm font-medium"
          >
            ← Back
          </button>
        ) : (
          <div />
        )}
        <button
          onClick={handleSubmit}
          disabled={!canNext()}
          className={`px-8 py-3 rounded-full text-sm font-semibold transition-all ${
            canNext()
              ? "btn-shimmer text-white shadow-lg shadow-primary-600/25"
              : "bg-surface-700 text-surface-200 cursor-not-allowed"
          }`}
        >
          {step < 4 ? "Continue →" : `Pay ₹${PRICING[form.song_length].toLocaleString("en-IN")} →`}
        </button>
      </div>
    </div>
  );
}
