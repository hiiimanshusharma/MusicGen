# MusicGen MVP 🎶
*Turn Your Story Into a Custom Song*

MusicGen is a full-stack AI-powered application that generates personalized, high-quality songs for life's special moments. You simply choose an occasion, tell us a story, and the AI generates custom lyrics and a professional song (with two stylistic versions!) in minutes.

---

## 🛠️ Tech Stack & Architecture

- **Frontend:** Next.js 14, React, Tailwind CSS, TypeScript
- **Backend:** FastAPI, Python 3.12, SQLAlchemy, PostgreSQL
- **Background Worker:** Celery with Redis broker
- **AI Integration:** OpenAI GPT-4 (Lyrics) + Suno AI (Music)
- **Payments:** Razorpay Gateway
- **Storage:** Amazon S3 (for generated audio files)
- **Auth:** Google OAuth2 (SSO)

---

## 🚀 Quick Start Guide

### Prerequisites
- Python 3.12+
- Node.js (v20+)
- Docker (or Memurai) for Redis

### 1. Configure Environment Variables
Copy the template files and fill in your API keys in both directories:

**Backend (`backend/.env`):**
```env
# Database & Redis Settings
DATABASE_URL=postgresql://user:password@localhost/musicgen
REDIS_URL=redis://localhost:6379/0

# API Keys
OPENAI_API_KEY=your_openai_key
SUNO_API_KEY=your_suno_key
RAZORPAY_KEY_ID=your_razorpay_key
RAZORPAY_KEY_SECRET=your_razorpay_secret

# AWS S3 Configuration
AWS_ACCESS_KEY_ID=your_aws_key
AWS_SECRET_ACCESS_KEY=your_aws_secret
AWS_BUCKET_NAME=your_bucket_name
AWS_REGION=us-east-1

# Auth Settings
JWT_SECRET=your_jwt_secret_key
GOOGLE_CLIENT_ID=your_google_id
```

**Frontend (`frontend/.env.local`):**
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_RAZORPAY_KEY=your_razorpay_key
```

### 2. Dependency Installation
If you haven't installed the dependencies yet:
- **Backend:** `cd backend && python -m venv venv && .\venv\Scripts\activate && pip install -r requirements.txt`
- **Frontend:** `cd frontend && npm install`

### 3. Run the Services (Easy Method)
We've provided Windows batch scripts in the root directory to instantly boot the environment, bypassing path and execution policy issues. Run these in 3 separate terminal tabs:

**Tab 1 (Backend API):**
```powershell
.\start-backend.cmd
```

**Tab 2 (Next.js Frontend):**
```powershell
.\start-frontend.cmd
```

**Tab 3 (Celery Worker):**
*Requires Redis to be running! `docker run -d -p 6379:6379 redis`*
```powershell
.\start-worker.cmd
```

### 4. Database Setup
Ensure you seed the database with the pre-defined 70+ occasions/categories:
```powershell
cd backend
.\venv\Scripts\python.exe -m app.scripts.seed_categories
```

---

## 📝 Features
- **70+ Occasions Matrix:** Wedding, Anniversary, Birthdays, Corporate, Apology, Lullaby, and more.
- **AI Lyricist:** Embedding names, genders, relationships, and context directly into GPT-4 tailored song structures.
- **Dual Variation Music Engine:** Generate and present Version A and Version B for users to pick their favorite tempo/vibe.
- **Regeneration Engine:** Unsatisfied users can purchase a regeneration tier to instantly create 2 new audio versions of the same lyrics.
- **Secure Access Delivery:** Unique URLs and dashboards to manage, download, and share generated songs.
- **Payment Lifecycle Tracking:** Polling queues tied directly to webhooks to track Razorpay validation into background generation task triggering via SSE.

---

## 📂 Project Structure

```text
y:\MusicGen
├── backend/
│   ├── app/
│   │   ├── api/            # FastAPI route controllers
│   │   ├── models/         # SQLAlchemy DB schemas
│   │   ├── services/       # Core business logic (OpenAI, Suno, Razorpay, S3)
│   │   ├── tasks/          # Celery asynchronous queue workers
│   │   ├── main.py         # Entry point, Middleware, Error Handlers
│   │   └── database.py     # DB Engine config
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── app/            # Next.js App Router pages (create, song, dashboard, gallery)
│   │   ├── components/     # UI Components (AudioPlayer, SongForm, ProgressTracker)
│   │   └── lib/            # Utilities and styling helpers
│   ├── package.json
│   └── next.config.mjs
├── specs/                  # Original PRDs, Architecture Plans, Tasks Tracker
└── start-*.cmd             # Startup batch scripts
```
