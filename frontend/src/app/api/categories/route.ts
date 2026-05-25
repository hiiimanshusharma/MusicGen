import { NextResponse } from "next/server";

/**
 * GET /api/categories — returns all category buckets with sub-categories (FR-004).
 *
 * This is a Next.js API route that proxies to the backend.
 * In production, this would be served directly by the FastAPI backend.
 */

// Fallback static data for development (matches seed_categories.py)
const CATEGORIES = [
  {
    id: 1,
    name: "Romantic Moments",
    illustration_url: "/illustrations/romantic.svg",
    sample_song_url: "/samples/romantic.mp3",
    subcategories: [
      { id: 1, name: "Proposal /Love Confession Song" },
      { id: 2, name: "Love Song" },
      { id: 3, name: "First Meet" },
      { id: 4, name: "Relationship Anniversary Song" },
      { id: 5, name: "Wedding Anniversary Song" },
    ],
  },
  {
    id: 2,
    name: "Pre-Wedding Ceremonies",
    illustration_url: "/illustrations/wedding.svg",
    sample_song_url: "/samples/wedding.mp3",
    subcategories: [
      { id: 6, name: "Pre Wedding Song" },
      { id: 7, name: "Roka Ceremony" },
      { id: 8, name: "Haldi Ceremony" },
      { id: 9, name: "Mehendi Ceremony" },
      { id: 10, name: "Couple Entry" },
      { id: 11, name: "Engagement / Ring Ceremony" },
      { id: 12, name: "Sangeet Ceremony" },
      { id: 13, name: "Cocktail Party" },
    ],
  },
  {
    id: 3,
    name: "Wedding Ceremonies",
    illustration_url: "/illustrations/wedding.svg",
    sample_song_url: "/samples/wedding.mp3",
    subcategories: [
      { id: 14, name: "Baraat Entry" },
      { id: 15, name: "Groom Entry" },
      { id: 16, name: "Bride Entry" },
      { id: 17, name: "Varmala Moment" },
      { id: 18, name: "Phere Song" },
      { id: 19, name: "Vidai Song" },
      { id: 20, name: "Wedding Highlight Song" },
    ],
  },
  {
    id: 4,
    name: "Post Wedding",
    illustration_url: "/illustrations/wedding.svg",
    sample_song_url: "/samples/wedding.mp3",
    subcategories: [
      { id: 21, name: "Wedding First Dance" },
      { id: 22, name: "Reception Entry" },
      { id: 23, name: "Honeymoon Highlight" },
      { id: 24, name: "After-Party Song" },
    ],
  },
  {
    id: 5,
    name: "Birthdays & Celebrations",
    illustration_url: "/illustrations/birthday.svg",
    sample_song_url: "/samples/birthday.mp3",
    subcategories: [
      { id: 25, name: "Birthday Song" },
      { id: 26, name: "Graduation Celebration" },
      { id: 27, name: "Promotion Celebration" },
      { id: 28, name: "Retirement Song" },
      { id: 29, name: "House Warming" },
      { id: 30, name: "Parents Anniversary" },
    ],
  },
  {
    id: 6,
    name: "Family Moments",
    illustration_url: "/illustrations/family.svg",
    sample_song_url: "/samples/family.mp3",
    subcategories: [
      { id: 31, name: "New Baby Welcome" },
      { id: 32, name: "Baby Shower" },
      { id: 33, name: "Gender Reveal" },
      { id: 34, name: "Mother Appreciation" },
      { id: 35, name: "Father Appreciation" },
    ],
  },
  {
    id: 7,
    name: "Emotional & Personal",
    illustration_url: "/illustrations/emotional.svg",
    sample_song_url: "/samples/emotional.mp3",
    subcategories: [
      { id: 36, name: "Apology Song" },
      { id: 37, name: "Healing / Breakup Song" },
      { id: 38, name: "Tribute to Someone" },
    ],
  },
  {
    id: 8,
    name: "Rap Song",
    illustration_url: "/illustrations/fun.svg",
    sample_song_url: "/samples/fun.mp3",
    subcategories: [
      { id: 39, name: "With Male Chorus" },
      { id: 40, name: "With Female Chorus" },
      { id: 41, name: "No Chorus" },
      { id: 42, name: "Duet Chorus" },
    ],
  },
];

export async function GET() {
  // In production, this would proxy to the FastAPI backend
  // For now, return static data matching the seed script
  return NextResponse.json({ categories: CATEGORIES });
}
