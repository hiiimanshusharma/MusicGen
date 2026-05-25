# Implementation Plan: MusicGen MVP AI Custom Song Generator

**Branch**: `001-musicgen` | **Date**: 2026-03-17 | **Spec**: [spec.md](file:///Y:/MusicGen/specs/001-musicgen/spec.md)
**Input**: Feature specification from `/specs/001-musicgen/spec.md`

## Summary

Build a full-stack AI-powered custom song generator platform. Users browse Netflix-style category buckets, fill a detailed song creation form, pay via Razorpay, receive AI-generated lyrics (editable, with up to 3 free regenerations), and then receive 2 asynchronous AI-generated music versions delivered via email. The platform includes a "My Songs" dashboard, public sharing, paid music regeneration, and real-time progress indicators during generation.

## Technical Context

**Language/Version**: Python 3.12 (Backend), TypeScript/JavaScript (Frontend)
**Primary Dependencies**:
- Frontend: Next.js 14+, Tailwind CSS
- Backend: FastAPI (Python), Celery (async task queue), Redis (broker)
- AI: OpenAI/Anthropic API (lyrics), Suno AI API (music generation)
**Storage**: PostgreSQL (relational data), AWS S3 or Supabase Storage (MP3 files)
**Testing**: pytest (backend), Jest + React Testing Library (frontend)
**Target Platform**: Web application (responsive), deployed on cloud (AWS/Vercel)
**Project Type**: Web application (frontend + backend)
**Performance Goals**: Song generation completed within 15 minutes; 50 concurrent orders without degradation
**Constraints**: All prices in INR; Google SSO only; email-only notifications for MVP; MP3-only downloads
**Scale/Scope**: 50 concurrent generation orders at launch; India + Global target geography

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Notes |
|-----------|--------|-------|
| I. User-Centric Experience | ✅ PASS | Netflix-style browsing, multi-step form, real-time progress indicators |
| II. High-Quality AI Integration | ✅ PASS | LLM for lyrics with name embedding + poetic transformation; Suno for music |
| III. Frictionless Payment & Auth | ✅ PASS | Google SSO only; Razorpay with UPI/Card/Netbanking/Wallets; payment before generation |
| IV. Asynchronous Processing & Delivery | ✅ PASS | Celery + Redis queue; email notification; dashboard with Processing/Ready/Failed states |
| V. Reliability & Failure Handling | ✅ PASS | Automatic retry on AI failure; refund eligible after secondary failure; silent queue on rate limits |

All constitution gates pass. No violations to justify.

## Project Structure

### Documentation (this feature)

```text
specs/001-musicgen/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
└── tasks.md             # Phase 2 output (/speckit.tasks command)
```

### Source Code (repository root)

```text
backend/
├── app/
│   ├── main.py               # FastAPI application entry point
│   ├── config.py              # Environment configuration
│   ├── models/
│   │   ├── user.py            # User model (Google SSO)
│   │   ├── order.py           # Order model (lifecycle, payment)
│   │   ├── song.py            # Song/lyrics/audio versions
│   │   └── category.py        # Category buckets & sub-categories
│   ├── api/
│   │   ├── auth.py            # Google SSO endpoints
│   │   ├── categories.py      # Category browsing endpoints
│   │   ├── songs.py           # Song creation, lyrics, regeneration
│   │   ├── orders.py          # Order management, payment
│   │   ├── dashboard.py       # My Songs dashboard endpoints
│   │   └── gallery.py         # Public song gallery endpoints
│   ├── services/
│   │   ├── lyrics_service.py  # LLM integration for lyrics generation
│   │   ├── music_service.py   # Suno AI integration for music
│   │   ├── payment_service.py # Razorpay integration
│   │   ├── email_service.py   # Email notifications
│   │   ├── storage_service.py # S3/Supabase file storage
│   │   └── queue_service.py   # Celery task orchestration
│   ├── tasks/
│   │   ├── generate_lyrics.py # Celery task: lyrics generation
│   │   └── generate_music.py  # Celery task: music generation
│   └── utils/
│       ├── order_id.py        # ORD-YYYY-NNNNNN generator
│       └── mp3_metadata.py    # MP3 metadata branding
├── tests/
│   ├── unit/
│   ├── integration/
│   └── contract/
├── requirements.txt
└── Dockerfile

frontend/
├── src/
│   ├── app/                   # Next.js app router
│   │   ├── page.tsx           # Homepage (Hero, Categories, How It Works)
│   │   ├── create/
│   │   │   └── page.tsx       # Song creation form
│   │   ├── dashboard/
│   │   │   └── page.tsx       # My Songs dashboard
│   │   ├── song/
│   │   │   └── [orderId]/
│   │   │       └── page.tsx   # Song delivery page
│   │   ├── gallery/
│   │   │   └── page.tsx       # Public song gallery
│   │   └── s/
│   │       └── [orderId]/
│   │           └── page.tsx   # Public share page
│   ├── components/
│   │   ├── Hero.tsx           # Hero section
│   │   ├── CategoryBucket.tsx # Netflix-style category row
│   │   ├── CategoryCard.tsx   # Individual card with preview
│   │   ├── SongForm.tsx       # Multi-step creation form
│   │   ├── LyricsEditor.tsx   # Lyrics review/edit component
│   │   ├── ProgressTracker.tsx # Real-time generation progress
│   │   ├── AudioPlayer.tsx    # Song version playback
│   │   ├── SongDashboard.tsx  # Dashboard table component
│   │   └── Navbar.tsx         # Navigation bar
│   └── services/
│       ├── api.ts             # Backend API client
│       └── auth.ts            # Google SSO client
├── public/
├── tests/
├── package.json
├── tailwind.config.ts
└── next.config.ts
```

**Structure Decision**: Web application structure (Option 2) with separate `backend/` (Python/FastAPI) and `frontend/` (Next.js/TypeScript) directories. This separation allows independent deployment, scaling, and tech stack isolation.

## Complexity Tracking

> No constitution violations detected. No complexity justifications needed.
