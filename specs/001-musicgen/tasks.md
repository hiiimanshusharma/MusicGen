          # Tasks: MusicGen MVP AI Custom Song Generator Platform

**Input**: Design documents from `/specs/001-musicgen/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Tests are NOT explicitly requested. Test tasks are EXCLUDED.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [x] T001 Create project directory structure per plan.md (backend/, frontend/, specs/)
- [x] T002 Initialize Python backend with FastAPI in backend/app/main.py and backend/requirements.txt
- [x] T003 [P] Initialize Next.js frontend with TypeScript in frontend/ using npx create-next-app
- [x] T004 [P] Configure Tailwind CSS in frontend/tailwind.config.ts
- [x] T005 [P] Create backend environment config in backend/app/config.py (DATABASE_URL, REDIS_URL, API keys, S3)
- [x] T006 [P] Create frontend environment config in frontend/.env.example and frontend/src/services/api.ts

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T007 Set up PostgreSQL database schema and Alembic migrations framework in backend/alembic/
- [x] T008 [P] Create User model in backend/app/models/user.py (id, google_id, name, email, created_at)
- [x] T009 [P] Create Category model in backend/app/models/category.py (id, name, illustration_url, sample_song_url, display_order)
- [x] T010 [P] Create SubCategory model in backend/app/models/category.py (id, category_id, name, display_order)
- [x] T011 [P] Create Order model in backend/app/models/order.py (id, order_id, user_id, status, song_length, language, amount_inr, created_at, completed_at)
- [x] T012 [P] Create SongRequest model in backend/app/models/song.py (all form fields per data-model.md)
- [x] T013 [P] Create LyricsSession model in backend/app/models/song.py (id, order_id, current_lyrics, song_title, regeneration_count, user_approved)
- [x] T014 [P] Create AudioVersion model in backend/app/models/song.py (id, order_id, version_label, s3_key, mp3_url, generation_round)
- [x] T015 [P] Create PaymentTransaction model in backend/app/models/order.py (id, order_id, razorpay_payment_id, payment_method, amount_inr, status, type)
- [x] T016 [P] Create SharedLink model in backend/app/models/song.py (id, order_id, user_id, is_public)
- [x] T017 Generate and run Alembic migration for all models in backend/alembic/versions/
- [x] T018 [P] Implement Google OAuth SSO endpoint in backend/app/api/auth.py (POST /api/auth/google)
- [x] T019 [P] Implement Google SSO client-side integration using NextAuth.js in frontend/src/services/auth.ts
- [x] T020 [P] Configure Celery with Redis broker in backend/app/services/queue_service.py
- [x] T021 [P] Implement S3 storage service in backend/app/services/storage_service.py (upload/download MP3)
- [x] T022 [P] Implement email service in backend/app/services/email_service.py (order confirmation + song ready templates)
- [x] T023 [P] Implement Order ID generator (ORD-YYYY-NNNNNN format) in backend/app/utils/order_id.py
- [x] T024 [P] Implement MP3 metadata tagger using Mutagen in backend/app/utils/mp3_metadata.py (Title, Artist, Album, Year, Genre)
- [x] T025 Create seed script for all 8 category buckets and 70+ sub-categories in backend/app/scripts/seed_categories.py
- [x] T026 [P] Implement Razorpay payment service in backend/app/services/payment_service.py (create order, verify payment)
- [x] T027 [P] Create Navbar component in frontend/src/components/Navbar.tsx (Logo | How It Works | Pricing | My Songs | Contact Us | Login)

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Homepage Discovery & Experience (Priority: P1) 🎯 MVP

**Goal**: Users land on a beautiful Netflix-style homepage, browse category buckets, listen to sample songs, and understand the platform.

**Independent Test**: Visit homepage → see Hero, How It Works, 8 category buckets with cards, sample songs, testimonials, footer.

### Implementation for User Story 1

- [x] T028 [P] [US1] Create Hero component in frontend/src/components/Hero.tsx (headline: "Turn Your Story Into a Song", CTA: "Create Your Song")
- [x] T029 [P] [US1] Create CategoryBucket component in frontend/src/components/CategoryBucket.tsx (horizontal scrolling row of cards)
- [x] T030 [P] [US1] Create CategoryCard component in frontend/src/components/CategoryCard.tsx (name, illustration, play button, sample preview, progress bar, duration)
- [x] T031 [P] [US1] Create AudioPlayer component in frontend/src/components/AudioPlayer.tsx (play/pause, progress bar, duration display)
- [x] T032 [US1] Implement GET /api/categories endpoint in backend/app/api/categories.py (return all buckets with sub-categories)
- [x] T033 [US1] Build homepage in frontend/src/app/page.tsx assembling Hero, HowItWorks, CategoryBuckets, SampleSongs, Testimonials, Footer
- [x] T034 [US1] Implement "How It Works" section in frontend/src/app/page.tsx (4 steps with icons)
- [x] T035 [P] [US1] Create Footer component in frontend/src/components/Footer.tsx (Pricing, Contact, Terms, Privacy links)

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently

---

## Phase 4: User Story 2 - Song Creation Data Entry (Priority: P1)

**Goal**: Users fill a comprehensive multi-step form with all song configuration options.

**Independent Test**: Select category → fill all form fields (names, story, rap choice, genre, voice, language, length) → submit successfully.

### Implementation for User Story 2

- [x] T036 [US2] Create SongForm component in frontend/src/components/SongForm.tsx (multi-step: Basic Details → Event Context → Story Input → Song Config)
- [x] T037 [US2] Implement Basic Details step in SongForm (Your Name, Recipient Name, Gender, Relationship)
- [x] T038 [US2] Implement Event Context step in SongForm (Occasion, Where the song will be played)
- [x] T039 [US2] Implement Story Input step with prompt examples ("How did you meet?", etc.) and encouragement text
- [x] T040 [US2] Implement Song Configuration step (Rap Decision mandatory, Genre optional with examples, Singer Voice, Language, Length, Reference Song optional)
- [x] T041 [US2] Implement POST /api/songs endpoint in backend/app/api/songs.py (validate form, create Razorpay order, return payment details)
- [x] T042 [US2] Build song creation page in frontend/src/app/create/page.tsx integrating SongForm with category context
- [x] T043 [US2] Implement dynamic pricing display in SongForm based on selected length (₹999/₹1499/₹1999 in INR)

**Checkpoint**: At this point, User Story 2 should be fully functional and testable independently

---

## Phase 5: User Story 3 - Authentication & Payment (Priority: P1)

**Goal**: Users authenticate via Google SSO and complete payment through Razorpay before generation starts.

**Independent Test**: Complete form → Google SSO login → Razorpay payment → Order confirmed with ID → Confirmation email received.

### Implementation for User Story 3

- [x] T044 [US3] Integrate Google SSO login prompt into song creation flow in frontend/src/app/create/page.tsx (trigger after form submit)
- [x] T045 [US3] Implement POST /api/orders/{order_id}/verify-payment endpoint in backend/app/api/orders.py (verify Razorpay signature, update order status)
- [x] T046 [US3] Implement payment failure handling: discard order immediately on failed payment (FR-035) in backend/app/api/orders.py
- [x] T047 [US3] Integrate Razorpay checkout UI in frontend/src/app/create/page.tsx (UPI, Card, Netbanking, Wallets)
- [x] T048 [US3] Trigger Order Confirmation email after successful payment in backend/app/api/orders.py

**Checkpoint**: At this point, User Story 3 should be fully functional and testable independently

---

## Phase 6: User Story 4 - Lyrics Review & Generation (Priority: P1)

**Goal**: AI generates lyrics with embedded names, users can review/edit/regenerate, and approve before music generation.

**Independent Test**: Pay → see generated lyrics with names included → edit title → regenerate (free 3x, then ₹200) → approve lyrics.

### Implementation for User Story 4

- [x] T049 [US4] Implement LLM lyrics generation service in backend/app/services/lyrics_service.py (call OpenAI API, embed names, transform story to poetic lines, generate title)
- [x] T050 [US4] Create Celery task for lyrics generation in backend/app/tasks/generate_lyrics.py (triggered after payment verification)
- [x] T051 [US4] Implement GET /api/orders/{order_id}/lyrics endpoint in backend/app/api/songs.py
- [x] T052 [US4] Implement PUT /api/orders/{order_id}/lyrics endpoint for manual editing in backend/app/api/songs.py
- [x] T053 [US4] Implement POST /api/orders/{order_id}/lyrics/regenerate endpoint in backend/app/api/songs.py (free ≤3, ₹200 after)
- [x] T054 [US4] Implement POST /api/orders/{order_id}/lyrics/approve endpoint in backend/app/api/songs.py (triggers music generation)
- [x] T055 [US4] Create LyricsEditor component in frontend/src/components/LyricsEditor.tsx (display lyrics, edit inline, edit title, regenerate button with counter)
- [x] T056 [US4] Build lyrics review page integrated into song flow in frontend/src/app/create/page.tsx

**Checkpoint**: At this point, User Story 4 should be fully functional and testable independently

---

## Phase 7: User Story 5 - Music Generation & Notification (Priority: P1)

**Goal**: System asynchronously generates 2 music versions via Suno AI, shows real-time progress, emails user when ready with link to song page.

**Independent Test**: Approve lyrics → see real-time progress → receive "Your Song is Ready" email → open song page with Player, Version A, Version B, Lyrics, Download, Regenerate.

### Implementation for User Story 5

- [x] T057 [US5] Implement Suno AI music generation service in backend/app/services/music_service.py (generate 2 versions, upload MP3s to S3, tag metadata)
- [x] T058 [US5] Create Celery task for music generation in backend/app/tasks/generate_music.py (triggered after lyrics approval, handles retry on failure)
- [x] T059 [US5] Implement automatic retry logic in generate_music.py (retry once on failure, mark refund eligible on second failure per FR-030)
- [x] T060 [US5] Implement silent queue retry on AI provider rate limits in backend/app/tasks/generate_music.py (FR-033)
- [x] T061 [US5] Implement GET /api/orders/{order_id}/progress SSE endpoint in backend/app/api/orders.py (real-time stages: Generating lyrics → Composing music → Finalizing)
- [x] T062 [US5] Implement GET /api/orders/{order_id}/versions endpoint in backend/app/api/songs.py
- [x] T063 [US5] Trigger "Your Song is Ready" email with song page link after successful generation in backend/app/tasks/generate_music.py
- [x] T064 [US5] Create ProgressTracker component in frontend/src/components/ProgressTracker.tsx (real-time named stages via SSE)
- [x] T065 [US5] Build song delivery page in frontend/src/app/song/[orderId]/page.tsx (Player, Version A/B, Lyrics, Download MP3, Regeneration option)
- [x] T066 [US5] Implement GET /api/orders/{order_id}/versions/{version_label}/download endpoint in backend/app/api/songs.py (stream MP3 with branded metadata, no watermark)

**Checkpoint**: At this point, User Story 5 should be fully functional — the core end-to-end flow is complete

---

## Phase 8: User Story 6 - My Songs Dashboard & Sharing (Priority: P2)

**Goal**: Users view all past songs in a dashboard, download MP3s, share via public links, and toggle public gallery visibility.

**Independent Test**: Login → My Songs dashboard → see list with statuses → download MP3 → share link → toggle public → verify in gallery.

### Implementation for User Story 6

- [x] T067 [US6] Implement GET /api/dashboard endpoint in backend/app/api/dashboard.py (return user's songs with statuses)
- [x] T068 [US6] Create SongDashboard component in frontend/src/components/SongDashboard.tsx (table: Title, Order ID, Length, Language, Status, Actions)
- [x] T069 [US6] Build dashboard page in frontend/src/app/dashboard/page.tsx with SongDashboard component
- [x] T070 [US6] Implement PUT /api/orders/{order_id}/visibility endpoint in backend/app/api/songs.py (toggle is_public)
- [x] T071 [US6] Implement GET /api/gallery endpoint in backend/app/api/dashboard.py (trending + recently created public songs)
- [x] T072 [US6] Build public gallery page in frontend/src/app/gallery/page.tsx
- [x] T073 [US6] Build public share page in frontend/src/app/s/[orderId]/page.tsx (shareable song page)
- [x] T074 [US6] Implement empty state messaging for new users with no songs in dashboard

**Checkpoint**: At this point, User Stories 1 through 6 should all work independently

---

## Phase 9: User Story 7 - Music Regeneration (Priority: P3)

**Goal**: Unsatisfied users pay to regenerate music with same lyrics, receiving 2 new audio versions.

**Independent Test**: Open completed song → click Regenerate → pay (₹799/₹1299/₹1799) → receive Version C, D → lyrics unchanged.

### Implementation for User Story 7

- [x] T075 [US7] Implement POST /api/orders/{order_id}/regenerate-music endpoint in backend/app/api/songs.py (create Razorpay order for regeneration pricing)
- [x] T076 [US7] Implement music regeneration Celery task flow in backend/app/tasks/generate_music.py (reuse lyrics, increment generation_round, generate 2 new versions)
- [x] T077 [US7] Add regeneration payment verification in backend/app/api/orders.py (verify payment, trigger regeneration task)
- [x] T078 [US7] Add regeneration UI to song delivery page in frontend/src/app/song/[orderId]/page.tsx (regenerate button, pricing display, version list expansion)

**Checkpoint**: All user stories should now be independently functional

---

## Phase 10: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [x] T079 [P] Add responsive design and mobile optimization across all frontend pages
- [x] T080 [P] Implement error state messaging for failed payments, failed generations, and API errors across all pages
- [x] T081 [P] Add loading skeleton states for all data-fetching components
- [x] T082 [P] Add SEO meta tags, Open Graph tags for song share pages in frontend
- [x] T083 Code cleanup: ensure consistent error handling patterns across all backend endpoints
- [x] T084 [P] Add rate limiting middleware to backend API in backend/app/main.py
- [x] T085 Run quickstart.md validation end-to-end

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-9)**: All depend on Foundational phase completion
  - US1 (Homepage): No other story dependencies
  - US2 (Form): No other story dependencies
  - US3 (Auth & Payment): No other story dependencies
  - US4 (Lyrics): Depends on US3 (payment must work)
  - US5 (Music Generation): Depends on US4 (lyrics must be approved)
  - US6 (Dashboard & Sharing): Depends on US5 (needs completed songs)
  - US7 (Regeneration): Depends on US5 (needs completed songs)
- **Polish (Phase 10)**: Depends on all desired user stories being complete

### Within Each User Story

- Models before services
- Services before endpoints
- Backend endpoints before frontend integration
- Core implementation before integration
- Story complete before moving to next priority

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel (T003-T006)
- All Foundational model tasks marked [P] can run in parallel (T008-T016)
- Foundation services marked [P] can run in parallel (T018-T027)
- US1 component tasks marked [P] can run in parallel (T028-T031, T035)
- All Polish tasks marked [P] can run in parallel (T079-T084)

---

## Implementation Strategy

### MVP First (User Stories 1-5)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: US1 - Homepage
4. Complete Phase 4: US2 - Song Form
5. Complete Phase 5: US3 - Auth & Payment
6. Complete Phase 6: US4 - Lyrics
7. Complete Phase 7: US5 - Music Generation
8. **STOP and VALIDATE**: Test full end-to-end flow
9. Deploy/demo if ready — this is the MVP

### Incremental Delivery

1. Setup + Foundational → Foundation ready
2. Add US1 (Homepage) → Test → Deploy (Landing page live!)
3. Add US2 + US3 + US4 + US5 → Test → Deploy (**Core MVP!**)
4. Add US6 (Dashboard/Sharing) → Test → Deploy
5. Add US7 (Regeneration) → Test → Deploy
6. Polish → Final release

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Avoid: vague tasks, same file conflicts, cross-story dependencies that break independence
