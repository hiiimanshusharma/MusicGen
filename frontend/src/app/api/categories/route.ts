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
      { id: 1, name: "Proposal Song" },
      { id: 2, name: "Love Confession" },
      { id: 3, name: "Couple Anniversary" },
      { id: 4, name: "Wedding First Dance" },
      { id: 5, name: "Bride Entry" },
      { id: 6, name: "Groom Entry" },
      { id: 7, name: "Couple Entry" },
      { id: 8, name: "Long Distance Love" },
      { id: 9, name: "Patch-Up Song" },
      { id: 10, name: "Valentine's Song" },
    ],
  },
  {
    id: 2,
    name: "Wedding & Ceremonies",
    illustration_url: "/illustrations/wedding.svg",
    sample_song_url: "/samples/wedding.mp3",
    subcategories: [
      { id: 11, name: "Engagement / Ring Ceremony" },
      { id: 12, name: "Roka Ceremony" },
      { id: 13, name: "Haldi Ceremony" },
      { id: 14, name: "Mehendi Ceremony" },
      { id: 15, name: "Baraat Entry" },
      { id: 16, name: "Varmala Moment" },
      { id: 17, name: "Vidai Song" },
      { id: 18, name: "Reception Entry" },
      { id: 19, name: "Wedding Highlight Song" },
    ],
  },
  {
    id: 3,
    name: "Birthdays & Celebrations",
    illustration_url: "/illustrations/birthday.svg",
    sample_song_url: "/samples/birthday.mp3",
    subcategories: [
      { id: 20, name: "Birthday Song" },
      { id: 21, name: "Milestone Birthday" },
      { id: 22, name: "Surprise Party Song" },
      { id: 23, name: "Friendship Celebration" },
      { id: 24, name: "Graduation Celebration" },
      { id: 25, name: "Promotion Celebration" },
      { id: 26, name: "Retirement Song" },
      { id: 27, name: "House Warming" },
      { id: 28, name: "Festival Celebration" },
    ],
  },
  {
    id: 4,
    name: "Family Moments",
    illustration_url: "/illustrations/family.svg",
    sample_song_url: "/samples/family.mp3",
    subcategories: [
      { id: 29, name: "New Baby Welcome" },
      { id: 30, name: "Baby Shower" },
      { id: 31, name: "Gender Reveal" },
      { id: 32, name: "Mother Appreciation" },
      { id: 33, name: "Father Appreciation" },
      { id: 34, name: "Parents Anniversary" },
      { id: 35, name: "Sibling Love" },
      { id: 36, name: "Family Tribute" },
    ],
  },
  {
    id: 5,
    name: "Friendship & Social",
    illustration_url: "/illustrations/friendship.svg",
    sample_song_url: "/samples/friendship.mp3",
    subcategories: [
      { id: 37, name: "Friendship Song" },
      { id: 38, name: "Best Friend Tribute" },
      { id: 39, name: "Friend Roast Song" },
      { id: 40, name: "Squad Anthem" },
      { id: 41, name: "College Memories" },
      { id: 42, name: "Reunion Song" },
      { id: 43, name: "Farewell Song" },
      { id: 44, name: "Long Distance Friendship" },
    ],
  },
  {
    id: 6,
    name: "Emotional & Personal",
    illustration_url: "/illustrations/emotional.svg",
    sample_song_url: "/samples/emotional.mp3",
    subcategories: [
      { id: 45, name: "Apology Song" },
      { id: 46, name: "Thank You Song" },
      { id: 47, name: "Motivation Song" },
      { id: 48, name: "Self-Love Song" },
      { id: 49, name: "Healing / Breakup Song" },
      { id: 50, name: "Missing Someone" },
      { id: 51, name: "Tribute to Someone" },
      { id: 52, name: "Memorial Song" },
    ],
  },
  {
    id: 7,
    name: "Fun & Creative",
    illustration_url: "/illustrations/fun.svg",
    sample_song_url: "/samples/fun.mp3",
    subcategories: [
      { id: 53, name: "Funny Roast Song" },
      { id: 54, name: "Custom Rap Song" },
      { id: 55, name: "Pet Tribute Song" },
      { id: 56, name: "Gaming Theme Song" },
      { id: 57, name: "Personal Theme Song" },
      { id: 58, name: "AI Birthday Rap" },
      { id: 59, name: "Inside Joke Song" },
    ],
  },
  {
    id: 8,
    name: "Business & Professional",
    illustration_url: "/illustrations/business.svg",
    sample_song_url: "/samples/business.mp3",
    subcategories: [
      { id: 60, name: "Company Anthem" },
      { id: 61, name: "Brand Promotion Song" },
      { id: 62, name: "Product Launch Song" },
      { id: 63, name: "Startup Pitch Song" },
      { id: 64, name: "Team Celebration Song" },
      { id: 65, name: "Corporate Event Song" },
    ],
  },
];

export async function GET() {
  // In production, this would proxy to the FastAPI backend
  // For now, return static data matching the seed script
  return NextResponse.json({ categories: CATEGORIES });
}
