# AI Custom Song Generator -- Product Scratchpad

## Product Vision

Create a platform where users can generate fully personalized songs for
life moments using AI. Users select a moment or emotion, provide simple
details, and receive a professionally structured AI-generated song they
can play or download.

Experience: Netflix-style browsing + simple form + AI song generation.

Primary positioning: "Create the perfect song for your love story."

Target launch geography: India + Global mix

Primary focus category: Romantic & Wedding songs

------------------------------------------------------------------------

# Homepage Structure

1.  Hero Section Headline: Turn Your Story Into a Song CTA: Create Your
    Song

2.  Category Buckets (Netflix-style grid)

Buckets and Categories:

Romantic Moments - Proposal Song - Love Confession - Couple
Anniversary - Wedding First Dance - Bride Entry - Groom Entry - Couple
Entry - Long Distance Love - Patch-Up Song - Valentine's Song

Wedding & Ceremonies - Engagement / Ring Ceremony - Roka Ceremony -
Haldi Ceremony - Mehendi Ceremony - Baraat Entry - Varmala Moment -
Vidai Song - Reception Entry - Wedding Highlight Song

Birthdays & Celebrations - Birthday Song - Milestone Birthday - Surprise
Party Song - Friendship Celebration - Graduation Celebration - Promotion
Celebration - Retirement Song - House Warming - Festival Celebration

Family Moments - New Baby Welcome - Baby Shower - Gender Reveal - Mother
Appreciation - Father Appreciation - Parents Anniversary - Sibling
Love - Family Tribute

Friendship & Social - Friendship Song - Best Friend Tribute - Friend
Roast Song - Squad Anthem - College Memories - Reunion Song - Farewell
Song - Long Distance Friendship

Emotional & Personal - Apology Song - Thank You Song - Motivation Song -
Self-Love Song - Healing / Breakup Song - Missing Someone - Tribute to
Someone - Memorial Song

Fun & Creative - Funny Roast Song - Custom Rap Song - Pet Tribute Song -
Gaming Theme Song - Personal Theme Song - AI Birthday Rap - Inside Joke
Song

Business & Professional - Company Anthem - Brand Promotion Song -
Product Launch Song - Startup Pitch Song - Team Celebration Song -
Corporate Event Song

------------------------------------------------------------------------

# Homepage Additional Sections

How It Works (also present in navbar)

Steps: 1. Choose Your Moment 2. Tell Us Your Story 3. AI Writes Your
Lyrics 4. Your Song Is Created

Other sections: - Sample songs with play preview - Testimonials -
Optional Public Song Gallery - Footer links (Pricing, Contact, Terms,
Privacy)

Navbar: Logo \| How It Works \| Pricing \| My Songs \| Contact Us \|
Login

------------------------------------------------------------------------

# Category Card UI

Each category card contains: - Category name - Illustration - Play
button - Sample song preview - Progress bar - Duration

------------------------------------------------------------------------

# Song Creation Flow

1.  User selects category
2.  Fill song details form
3.  Login with Google SSO
4.  Payment
5.  Lyrics generation
6.  Lyrics review/edit/regenerate
7.  Music generation
8.  Email notification when ready

------------------------------------------------------------------------

# Song Creation Form Fields

Basic Details - Your name - Recipient name - Gender - Relationship

Event Context - Occasion - Where the song will be played

Story Input Prompt examples: - How did you meet? - Funny memories -
Special trips - Why they are special

Song Configuration

Rap Decision (Mandatory) - Include Rap - No Rap

Genre (Optional) Examples: Pop Bollywood Acoustic Indie EDM Classical
Folk

Singer Voice Options - Male - Female - Duet

Language Options - English - Hindi - Punjabi - Tamil - Telugu - Spanish

Song Length Options - Up to 1 minute - Up to 2 minutes - Up to 3 minutes

Reference Song (Optional)

------------------------------------------------------------------------

# Lyrics System

Lyrics are always included.

Users see lyrics before music generation.

Capabilities: - Manual editing allowed - Up to 3 free lyric
regenerations - After 3 regenerations cost: ₹200 each

Names included automatically in lyrics if provided.

Users encouraged to include: - memories - inside jokes - stories

AI transforms raw text into poetic lines.

Song Title AI generates titles but user can edit.

------------------------------------------------------------------------

# Music Generation

Initial generation produces: 2 song versions (Suno returns two outputs)

Example: Version A Version B

------------------------------------------------------------------------

# Music Regeneration

Users can regenerate music if unsatisfied.

Each regeneration generates 2 new versions.

Pricing:

60 sec song: ₹799 2 minute song: ₹1299 3 minute song: ₹1799

Example result: Version A Version B Version C Version D

Lyrics remain the same during music regeneration.

------------------------------------------------------------------------

# Song Length Pricing

Up to 1 minute: ₹999 Up to 2 minutes: ₹1499 Up to 3 minutes: ₹1999

Currency: INR

------------------------------------------------------------------------

# Authentication

Google SSO only.

Stored data: - user_id - google_id - name - email - created_at

Login flow: Login → Payment → Generation

------------------------------------------------------------------------

# Payment

Payment gateway options: Razorpay or Stripe

Methods supported: UPI Card Netbanking Wallets

------------------------------------------------------------------------

# Order System

Each purchase generates unique Order ID.

Example: ORD-2026-000384

Used for: - tracking - support - troubleshooting

Order lifecycle: Payment Received Lyrics Generated Music Generation
Completed

Failure states: Music Generation Failed Retry Attempt Refund Eligible

------------------------------------------------------------------------

# Song Delivery

Song generation runs asynchronously.

User receives email when ready.

Email includes link to song page.

Song page contains: - Player - Version A - Version B - Lyrics - Download
MP3 - Regeneration option

------------------------------------------------------------------------

# My Songs Dashboard

Users can view past songs.

Example: Song Title Order ID Length Language Status

Actions: Play Download View Lyrics Share Regenerate

Statuses: Processing Ready Failed

------------------------------------------------------------------------

# Sharing System

Public share links allowed.

Example link: site.com/s/ORD-2026-000384

Songs private by default. User can toggle public visibility.

Public gallery only includes songs users publish.

------------------------------------------------------------------------

# Public Song Gallery

Optional opt‑in by user.

Shows: Trending Songs Recently Created

Used for: - inspiration - SEO - trust

------------------------------------------------------------------------

# Download Policy

Users can download MP3 only.

Estimated sizes: 1 min ≈ 1MB 2 min ≈ 2MB 3 min ≈ 3MB

MP3 Metadata includes platform branding.

Example metadata: Title Artist: Generated by Platform Album: Custom AI
Songs Year Genre

No audio watermark.

------------------------------------------------------------------------

# Ownership

Users receive full ownership rights.

Rights include: - personal use - commercial use - social media - ads -
events

License: Perpetual Royalty-free Worldwide

------------------------------------------------------------------------

# Refund Policy

If generation fails:

Step 1: automatic retry Step 2: if second attempt fails → refund
eligible

Refund not applicable for dissatisfaction.

Instead users use paid regeneration.

------------------------------------------------------------------------

# Notification System

Email only for MVP.

Emails: Order confirmation Song ready notification

Example subject: Your Song is Ready

------------------------------------------------------------------------

# Architecture

Frontend: Next.js Tailwind

Backend: Node.js

Storage: AWS S3 or Supabase

AI: LLM for lyrics Suno AI for music

Payments: Razorpay

Auth: Google OAuth

Queue system recommended for scaling.

------------------------------------------------------------------------

# Future Features

Voice cloning Lyric video generation Wedding bundles WhatsApp
notifications Public trending songs Marketplace
