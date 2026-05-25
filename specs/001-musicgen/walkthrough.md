# Walkthrough: MusicGen MVP — Complete Implementation

**85/85 tasks complete** across 10 phases. Full-stack AI custom song generator platform.

---

## Architecture Overview

```mermaid
graph TD
    U[User Browser] --> FE[Next.js Frontend :3000]
    FE --> |API Proxy| BE[FastAPI Backend :8000]
    BE --> DB[(PostgreSQL)]
    BE --> RD[(Redis)]
    BE --> RZ[Razorpay]
    BE --> OA[OpenAI GPT-4]
    BE --> S3[(AWS S3)]
    RD --> CW[Celery Worker]
    CW --> OA
    CW --> SU[Suno AI]
    CW --> S3
    CW --> EM[SMTP Email]
```

---

## Backend — `backend/app/`

### API Endpoints (6 modules, 20+ routes)

| Module | Key Routes | FR |
|--------|------------|-----|
| `auth.py` | `POST /api/auth/google` → JWT | FR-010 |
| `categories.py` | `GET /api/categories` | FR-004 |
| `songs.py` | `POST /api/songs`, lyrics CRUD, versions, download, regenerate, visibility | FR-006→FR-027 |
| `orders.py` | `POST verify-payment`, `GET progress` (SSE) | FR-011, FR-034 |
| `dashboard.py` | `GET /api/dashboard`, `GET /api/gallery` | FR-022, FR-025 |
| `share.py` | `GET /api/share/{id}` (no auth) | FR-027 |

### Models (4 files, 8+ entities)

| File | Models |
|------|--------|
| `user.py` | `User` (Google SSO) |
| `category.py` | `Category`, `SubCategory` (8 buckets, 70+ occasions) |
| `order.py` | `Order` (9-state lifecycle), `PaymentTransaction` |
| `song.py` | `SongRequest`, `LyricsSession`, `AudioVersion`, `SharedLink` |

### Services & Tasks

| File | Purpose |
|------|---------|
| `lyrics_service.py` | GPT-4 lyrics with name embedding (FR-014) |
| `music_service.py` | Suno AI → 2 versions → S3 → metadata tag |
| `payment_service.py` | Razorpay create/verify, pricing constants |
| `storage_service.py` | S3 upload/download/presigned URLs |
| `email_service.py` | Order confirmation + Song Ready emails |
| `generate_lyrics.py` | Celery task — async after payment |
| `generate_music.py` | Celery task — retry, rate-limit handling, refund (FR-030/033) |

### Infrastructure

| File | What |
|------|------|
| `main.py` | FastAPI app, CORS, rate limiter (60/min), global error handlers |
| `config.py` | All env settings (DB, Redis, APIs, S3, JWT) |
| `database.py` | SQLAlchemy engine + session |
| `seed_categories.py` | 8 buckets, 70+ sub-categories |

---

## Frontend — `frontend/src/`

### Pages (6 routes)

| Route | File | Purpose |
|-------|------|---------|
| `/` | `page.tsx` | Homepage: Hero, How It Works, Categories, Testimonials, Pricing |
| `/create` | `create/page.tsx` | Category picker → multi-step SongForm |
| `/song/[id]` | `song/[orderId]/page.tsx` | Progress → Lyrics review → Song delivery |
| `/dashboard` | `dashboard/page.tsx` | My Songs with status badges + inline players |
| `/gallery` | `gallery/page.tsx` | Public community songs (play-only) |
| `/s/[id]` | `s/[orderId]/page.tsx` | Public share page (no auth) |

### Components (12 files)

| Component | Key Features |
|-----------|-------------|
| `Navbar.tsx` | Responsive, glassmorphism, auth status |
| `Hero.tsx` | Animated gradient orbs, CTA |
| `SongForm.tsx` | 4-step form with all fields, dynamic pricing |
| `LyricsEditor.tsx` | Inline edit, title edit, regenerate counter |
| `ProgressTracker.tsx` | 4-stage visual tracker via SSE |
| `SongDelivery.tsx` | Dual-version players, download, share, visibility toggle |
| `AudioPlayer.tsx` | Play/pause, seek, progress bar, compact mode |
| `CategoryBucket.tsx` | Netflix-style horizontal scroll |
| `CategoryCard.tsx` | Hover effects, gradient overlay |
| `Footer.tsx` | Links, copyright, ownership notice |
| `Skeletons.tsx` | Loading skeletons for all page types |
| `ErrorStates.tsx` | Payment, generation, network, 404 errors |

### Design System — `globals.css`

Glassmorphism (`glass`), gradient text, shimmer buttons, card hover, custom scrollbar, mobile safe-area, touch targets (44px), responsive text scaling, fade-in and pulse animations.

---

## End-to-End User Flow

```
Homepage → Pick Category → Fill 4-Step Form → Google SSO Login → Razorpay Payment
→ Lyrics Generated (GPT-4) → Review/Edit/Regenerate → Approve
→ Music Generated (Suno AI, 2 versions) → Email Notification
→ Listen/Download/Share → Dashboard (My Songs) → Public Gallery
```

---

## Setup

```bash
# Backend
cd backend && pip install -r requirements.txt
cp .env.example .env  # Fill API keys
uvicorn app.main:app --reload --port 8000

# Frontend  
cd frontend && npm install
cp .env.example .env.local
npm run dev

# Worker + Seed
celery -A app.services.queue_service:celery_app worker
python -m app.scripts.seed_categories
```

> **Lint note**: All IDE lint errors resolve after running `npm install` and `pip install`.
