# Feature Specification: MusicGen MVP AI Custom Song Generator Platform

**Feature Branch**: `001-musicgen`
**Created**: 2026-03-17
**Status**: Draft
**Input**: User description: "MusicGen MVP AI custom song generator platform"

## Clarifications

### Session 2026-03-17

- Q: What is the maximum acceptable wait time for a user to receive their generated song after payment? → A: Under 15 minutes
- Q: How many concurrent song generation orders should the system handle at launch? → A: Up to 50 concurrent orders
- Q: How should the system handle AI provider rate limits or temporary unavailability? → A: Silently queue and retry without notifying the user
- Q: Should the platform display real-time progress indicators during song generation? → A: Yes, real-time progress indicator (e.g., "Generating lyrics… Composing music… Finalizing…")
- Q: How should the system handle a failed or abandoned payment? → A: Discard the order immediately; user must restart the form

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Homepage Discovery & Experience (Priority: P1)

As a visitor, I want to land on a homepage that presents a Netflix-style browsing grid of category buckets so I can easily find the occasion that matters to me, listen to sample songs, read testimonials, and navigate the platform.

**Why this priority**: The top-of-funnel experience dictates user engagement.

**Independent Test**: Can be tested by visiting the homepage, viewing the Hero Section ("Turn Your Story Into a Song", CTA: "Create Your Song") and verifying the How-It-Works layout, all Category Buckets, sample songs with play preview, testimonials section, optional Public Song Gallery preview, and footer links (Pricing, Contact, Terms, Privacy).

**Acceptance Scenarios**:
1. **Given** a user opens the application, **When** the page loads, **Then** they see a Hero Section with the headline "Turn Your Story Into a Song" and a CTA button "Create Your Song".
2. **Given** a user scrolls the homepage, **When** they reach the category section, **Then** they see scrollable horizontal Netflix-style buckets for all 8 category groups (Romantic Moments, Wedding & Ceremonies, Birthdays & Celebrations, Family Moments, Friendship & Social, Emotional & Personal, Fun & Creative, Business & Professional) with individual sub-categories within each bucket.
3. **Given** a user sees a category card, **When** they interact with it, **Then** the card displays: Category name, Illustration, Play button, Sample song preview, Progress bar, and Duration.
4. **Given** a user scrolls further, **When** they reach the "How It Works" section, **Then** they see four steps: (1) Choose Your Moment, (2) Tell Us Your Story, (3) AI Writes Your Lyrics, (4) Your Song Is Created.
5. **Given** a user reaches additional homepage sections, **When** they scroll, **Then** they see Sample songs with play preview, Testimonials section, an optional Public Song Gallery, and Footer links (Pricing, Contact, Terms, Privacy).
6. **Given** a user looks at the navigation bar, **When** the page loads, **Then** the Navbar contains: Logo | How It Works | Pricing | My Songs | Contact Us | Login.

---

### User Story 2 - Comprehensive Song Creation Data Entry (Priority: P1)

As a user, I want a multi-step form that lets me input highly specific details (story, names, gender, relationship, event context) and configure the song parameters (Rap choice, genre, singer voice, language, length, reference song) so the AI has maximum context.

**Why this priority**: Required for generation accuracy.

**Independent Test**: Can be tested by filling each form field and verifying the submitted payload contains all prompt components.

**Acceptance Scenarios**:
1. **Given** a user selects a category, **When** they enter Basic Details, **Then** they MUST provide: Your Name, Recipient Name, Gender, Relationship.
2. **Given** a user fills Event Context, **When** they proceed, **Then** they MUST specify: Occasion, Where the song will be played.
3. **Given** a user reaches the Story Input section, **When** they see the prompt area, **Then** they see prompt examples such as: "How did you meet?", "Funny memories", "Special trips", "Why they are special". Users are encouraged to include memories, inside jokes, and stories.
4. **Given** a user configures Song Configuration, **When** they reach the Rap Decision field, **Then** they MUST choose either "Include Rap" or "No Rap" (Mandatory field).
5. **Given** a user optionally configures Genre, **When** they see the dropdown, **Then** examples include: Pop, Bollywood, Acoustic, Indie, EDM, Classical, Folk.
6. **Given** a user selects Singer Voice, **When** they choose, **Then** options are: Male, Female, Duet.
7. **Given** a user selects Language, **When** they choose, **Then** options are: English, Hindi, Punjabi, Tamil, Telugu, Spanish.
8. **Given** a user selects Song Length, **When** they choose, **Then** options are: Up to 1 minute, Up to 2 minutes, Up to 3 minutes.
9. **Given** a user optionally adds a Reference Song, **When** they proceed, **Then** the system accepts the reference for AI context.
10. **Given** a user has completed the form, **When** they click submit, **Then** they are prompted to Login with Google SSO before proceeding to Payment.

---

### User Story 3 - Authentication & Payment (Priority: P1)

As a user who has completed the song creation form, I want to authenticate via Google SSO and pay using my preferred method so that my order is initiated.

**Why this priority**: Gate that must occur before any AI processing begins. Login → Payment → Generation sequence is mandatory.

**Independent Test**: Can be tested by completing the form, logging in with Google SSO, and paying through supported methods.

**Acceptance Scenarios**:
1. **Given** a user submits the form, **When** they are prompted to log in, **Then** authentication MUST happen via Google SSO only, and the system stores user_id, google_id, name, email, and created_at.
2. **Given** a user is authenticated, **When** they proceed to payment, **Then** the payment is processed through a supported gateway (Razorpay or Stripe) with methods: UPI, Card, Netbanking, Wallets.
3. **Given** the user pays, **When** the payment is confirmed, **Then** the system assigns a unique Order ID (e.g., ORD-2026-000384) and sends an Order Confirmation email.
4. **Given** pricing is displayed, **When** the user sees amounts, **Then** all prices are displayed in INR (₹).

---

### User Story 4 - Lyrics Review & Generation (Priority: P1)

As a purchasing user, I want the system to generate lyrics based on my story, automatically embed the names I provided, and transform my raw text into poetic lines so I can review/edit the lyrics before audio generation.

**Why this priority**: Core step to ensure user satisfaction prior to expensive audio generation.

**Independent Test**: Can be tested by submitting a prompt, paying, and reviewing the AI-provided lyrics.

**Acceptance Scenarios**:
1. **Given** a user has paid, **When** the AI returns the lyrics, **Then** the lyrics MUST automatically include the provided names, and the AI MUST transform raw user text (memories, jokes, stories) into poetic lines.
2. **Given** lyrics are generated, **When** the user sees the title, **Then** the AI generates titles but the user can edit the title.
3. **Given** a user reviews lyrics, **When** they want changes, **Then** they can manually edit the lyrics directly.
4. **Given** a user requests lyric regeneration, **When** they click regenerate, **Then** the first 3 regenerations are free, and any further request prompts a ₹200 fee per regeneration.
5. **Given** lyrics are always included, **When** the user proceeds, **Then** lyrics MUST be shown to the user before music generation begins.

---

### User Story 5 - Music Generation & Notification (Priority: P1)

As a purchasing user who approved the lyrics, I want the system to asynchronously generate the music track in two distinct versions, and email me when it's done.

**Why this priority**: Core value delivery mechanism.

**Independent Test**: Tested by approving lyrics, observing the status change to Processing, receiving the delivery email, and finding two generated MP3 versions.

**Acceptance Scenarios**:
1. **Given** approved lyrics, **When** the backend connects to the AI music provider, **Then** it generates exactly 2 song versions (Version A, Version B).
2. **Given** the processing is complete, **When** the job finishes, **Then** an email with the subject "Your Song is Ready" is dispatched to the user's email containing the unique link to the song page.
3. **Given** the user opens the song page from the email, **When** they view the page, **Then** it contains: Player, Version A, Version B, Lyrics, Download MP3 button, and Regeneration option.

---

### User Story 6 - "My Songs" Dashboard and Sharing (Priority: P2)

As a returning user, I want a dashboard summarizing my past orders with playback, sharing, and download options, so I hold long-term access to my purchases.

**Why this priority**: Important for retention, trust, and brand distribution (sharing).

**Independent Test**: Tested by logging into the dashboard and performing a download, share, and private/public toggle.

**Acceptance Scenarios**:
1. **Given** a user visits their dashboard, **When** the page loads, **Then** they see a list with columns: Song Title, Order ID, Length, Language, Status (Processing, Ready, Failed).
2. **Given** a completed song in the dashboard, **When** the user interacts with it, **Then** they can: Play, Download, View Lyrics, Share, Regenerate.
3. **Given** a completed song, **When** the user clicks download, **Then** they receive an MP3 file (~1MB per minute) with platform branding explicitly baked into the audio file metadata (Title, Artist: Generated by Platform, Album: Custom AI Songs, Year, Genre), with NO audio watermark.
4. **Given** a completed song, **When** the user selects the share action, **Then** a unique public URL (e.g., site.com/s/ORD-2026-000384) is generated.
5. **Given** a completed song, **When** the user marks it as public, **Then** it becomes available in the platform's Public Song Gallery (opt-in only).
6. **Given** the Public Song Gallery, **When** users browse it, **Then** it shows Trending Songs and Recently Created songs, serving as inspiration, SEO, and trust.
7. **Given** songs are created, **When** the user has not toggled public visibility, **Then** songs are private by default. Public gallery only includes songs that users explicitly publish.

---

### User Story 7 - Music Regeneration (Priority: P3)

As a user unsatisfied with the musical output, I want to pay a separate fee to regenerate the audio using the *same* lyrics to receive fresh versions.

**Why this priority**: Helps with satisfaction and acts as a secondary revenue stream.

**Independent Test**: Tested by opening a completed order, navigating to music regeneration, paying the regeneration pricing tier (₹799/₹1299/₹1799), and receiving 2 additional versions assigned to the original order.

**Acceptance Scenarios**:
1. **Given** the user requests a music regeneration on an existing track, **When** they pay the appropriate fee based on length (60 sec: ₹799, 2 min: ₹1299, 3 min: ₹1799), **Then** they receive 2 new versions (e.g., Version C and Version D) based on the original lyrics.
2. **Given** a music regeneration is initiated, **When** processing completes, **Then** the lyrics remain the same during music regeneration; only the audio changes.

### Edge Cases

- What happens if the AI music provider fails a generation task? (Automatic retry; if fails again -> refund eligible).
- How does the system handle concurrent generation requests? (Must use an asynchronous queue structure).
- Does user dissatisfaction with the final audio qualify for a refund? (No. They must use the paid music regeneration feature).
- What happens when a user closes the browser during payment/processing? (Order ID tracks state; user can return via My Songs dashboard).
- What if the AI provider rate-limits or is temporarily unavailable? (System silently queues and retries automatically without user notification).
- What happens if payment fails or is abandoned? (Order is discarded immediately; user must restart the form).

## Requirements *(mandatory)*

### Functional Requirements

**Homepage & Navigation:**
- **FR-001**: System MUST present a Homepage with a Hero Section (Headline: "Turn Your Story Into a Song", CTA: "Create Your Song"), a "How It Works" section (4 steps: Choose Your Moment → Tell Us Your Story → AI Writes Your Lyrics → Your Song Is Created), and a Netflix-style grid of Category Buckets.
- **FR-002**: System MUST display a Navbar with: Logo | How It Works | Pricing | My Songs | Contact Us | Login.
- **FR-003**: Homepage MUST include: Sample songs with play preview, Testimonials, optional Public Song Gallery preview, and Footer links (Pricing, Contact, Terms, Privacy).

**Category System:**
- **FR-004**: System MUST present 8 category buckets with all sub-categories exactly as defined:
  - Romantic Moments: Proposal Song, Love Confession, Couple Anniversary, Wedding First Dance, Bride Entry, Groom Entry, Couple Entry, Long Distance Love, Patch-Up Song, Valentine's Song
  - Wedding & Ceremonies: Engagement/Ring Ceremony, Roka Ceremony, Haldi Ceremony, Mehendi Ceremony, Baraat Entry, Varmala Moment, Vidai Song, Reception Entry, Wedding Highlight Song
  - Birthdays & Celebrations: Birthday Song, Milestone Birthday, Surprise Party Song, Friendship Celebration, Graduation Celebration, Promotion Celebration, Retirement Song, House Warming, Festival Celebration
  - Family Moments: New Baby Welcome, Baby Shower, Gender Reveal, Mother Appreciation, Father Appreciation, Parents Anniversary, Sibling Love, Family Tribute
  - Friendship & Social: Friendship Song, Best Friend Tribute, Friend Roast Song, Squad Anthem, College Memories, Reunion Song, Farewell Song, Long Distance Friendship
  - Emotional & Personal: Apology Song, Thank You Song, Motivation Song, Self-Love Song, Healing/Breakup Song, Missing Someone, Tribute to Someone, Memorial Song
  - Fun & Creative: Funny Roast Song, Custom Rap Song, Pet Tribute Song, Gaming Theme Song, Personal Theme Song, AI Birthday Rap, Inside Joke Song
  - Business & Professional: Company Anthem, Brand Promotion Song, Product Launch Song, Startup Pitch Song, Team Celebration Song, Corporate Event Song
- **FR-005**: Each category card MUST contain: Category name, Illustration, Play button, Sample song preview, Progress bar, Duration.

**Song Creation Form:**
- **FR-006**: System MUST capture Basic Details: Your Name, Recipient Name, Gender, Relationship.
- **FR-007**: System MUST capture Event Context: Occasion, Where the song will be played.
- **FR-008**: System MUST present Story Input with prompt examples ("How did you meet?", "Funny memories", "Special trips", "Why they are special"). Users MUST be encouraged to include memories, inside jokes, and stories.
- **FR-009**: System MUST capture Song Configuration: Rap Decision (Mandatory: Include Rap / No Rap), Genre (Optional: Pop, Bollywood, Acoustic, Indie, EDM, Classical, Folk), Singer Voice (Male / Female / Duet), Language (English, Hindi, Punjabi, Tamil, Telugu, Spanish), Song Length (Up to 1 min / 2 min / 3 min), Reference Song (Optional).

**Authentication:**
- **FR-010**: System MUST authenticate users via Google SSO only, storing user_id, google_id, name, email, and created_at. Login flow: Login → Payment → Generation.

**Payment:**
- **FR-011**: System MUST process payments via Razorpay or Stripe, supporting methods: UPI, Card, Netbanking, Wallets. All prices displayed in INR (₹).
- **FR-012**: System MUST charge users based on song length: Up to 1 min: ₹999, Up to 2 min: ₹1499, Up to 3 min: ₹1999. Payment MUST occur prior to any AI generation.

**Lyrics System:**
- **FR-013**: System MUST always generate and display lyrics to the user before music generation begins.
- **FR-014**: Lyrics MUST automatically include user-provided names. AI MUST transform raw user text into poetic lines.
- **FR-015**: System MUST allow manual lyric editing and up to 3 free AI lyric regenerations. Beyond 3 regenerations, each costs ₹200.
- **FR-016**: System MUST generate a Song Title automatically, and the user MUST be able to edit it.

**Order System:**
- **FR-017**: Each purchase MUST generate a unique Order ID (e.g., ORD-2026-000384) used for tracking, support, and troubleshooting.
- **FR-018**: Order lifecycle states: Payment Received → Lyrics Generated → Music Generation Completed. Failure states: Music Generation Failed → Retry Attempt → Refund Eligible.

**Music Generation:**
- **FR-019**: System MUST asynchronously generate exactly 2 initial music versions (Version A, Version B) per paid order.
- **FR-020**: System MUST recommend/use a queue system for scaling asynchronous generation.

**Music Regeneration:**
- **FR-021**: System MUST allow paid music regeneration (using same lyrics) priced at: 60 sec: ₹799, 2 min: ₹1299, 3 min: ₹1799. Each regeneration produces exactly 2 new versions. Lyrics remain the same.

**Song Delivery:**
- **FR-022**: Song generation runs asynchronously. User MUST receive email when ready. Email MUST include link to the song page.
- **FR-023**: Song page MUST contain: Player, Version A, Version B, Lyrics, Download MP3 button, Regeneration option.

**Notification System:**
- **FR-024**: Email only for MVP. System MUST send: Order Confirmation email and "Your Song is Ready" notification (example subject: "Your Song is Ready").

**My Songs Dashboard:**
- **FR-025**: System MUST display a "My Songs" dashboard listing: Song Title, Order ID, Length, Language, Status (Processing, Ready, Failed), with actions: Play, Download, View Lyrics, Share, Regenerate.

**Download Policy:**
- **FR-026**: System MUST allow MP3 downloads only. Estimated sizes: 1 min ≈ 1MB, 2 min ≈ 2MB, 3 min ≈ 3MB. MP3 Metadata MUST include: Title, Artist ("Generated by Platform"), Album ("Custom AI Songs"), Year, Genre. NO audio watermark.

**Sharing System:**
- **FR-027**: System MUST support public share links (e.g., site.com/s/ORD-2026-000384). Songs MUST be private by default. User can toggle public visibility. Public gallery only includes songs users explicitly publish.

**Public Song Gallery:**
- **FR-028**: Gallery is optional opt-in by user. MUST show: Trending Songs, Recently Created. Used for inspiration, SEO, and trust.

**Ownership:**
- **FR-029**: Users receive full ownership rights: personal use, commercial use, social media, ads, events. License: Perpetual, Royalty-free, Worldwide.

**Refund Policy:**
- **FR-030**: If generation fails: Step 1 automatic retry, Step 2 if second attempt fails → refund eligible. Refund NOT applicable for dissatisfaction. Users use paid regeneration instead.

**Performance:**
- **FR-031**: System MUST complete music generation and deliver the song to the user within 15 minutes of payment confirmation under normal operating conditions.

**Scalability:**
- **FR-032**: System MUST support at least 50 concurrent song generation orders at launch without degradation.

**Integration & Resilience:**
- **FR-033**: If the AI music provider imposes rate limits or is temporarily unavailable, the system MUST silently queue the order and retry automatically without notifying the user of the delay.

**UX States:**
- **FR-034**: During song generation, system MUST display a real-time progress indicator showing named stages (e.g., "Generating lyrics…", "Composing music…", "Finalizing…") rather than a static status. Empty states (e.g., new user with no songs) and error states (e.g., failed payment) MUST show contextual messaging.

**Payment Failure:**
- **FR-035**: If a payment fails or is abandoned, the system MUST discard the order immediately. The user MUST restart the song creation form from the beginning. No pending/draft orders are retained.

### Key Entities

- **User**: Google SSO Profile (user_id, google_id, name, email, created_at).
- **Category**: Bucket group and individual sub-category (name, illustration, sample song).
- **Song Request Details**: Payload containing Names, Recipient, Gender, Relationship, Occasion, Where Played, Story Input, Rap Decision, Genre, Singer Voice, Language, Length, Reference Song.
- **Order**: Transaction record (Order ID, User ID, Payment Status, Lifecycle Status, Song Length, Language, Created At).
- **Lyrics Session**: Tracked lyric text, title, regeneration count, editing history.
- **Song Package**: Final output with text lyrics and multiple audio versions (A, B, C, D...) with visibility flags and MP3 metadata.
- **Payment Transaction**: Gateway reference, method used, amount in INR, status.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 95% of users can browse, fill the entire custom form, and reach payment in under 4 minutes.
- **SC-002**: Delivery queue correctly fires automated emails with working links mapping to the generated payload for 99.9% of completed runs.
- **SC-003**: The downloaded MP3 files correctly register all configured metadata attributes (Title, Artist, Album, Year, Genre) across standard media players.
- **SC-004**: Music/Lyric regeneration correctly processes state transitions and strictly enforces pricing gates.
- **SC-005**: All 8 category buckets with their complete sub-categories are browsable and lead to the correct song creation flow.
- **SC-006**: Order Confirmation and Song Ready emails are delivered within 60 seconds of the triggering event for 99% of orders.
- **SC-007**: 95% of songs are fully generated and delivered within 15 minutes of payment confirmation.
- **SC-008**: System handles 50 concurrent generation orders without queue failures or degraded delivery times.

## Future Features *(out of scope for MVP)*

The following features are explicitly OUT OF SCOPE for the MVP but noted for future consideration:
- Voice cloning
- Lyric video generation
- Wedding bundles
- WhatsApp notifications
- Public trending songs (enhanced)
- Marketplace
