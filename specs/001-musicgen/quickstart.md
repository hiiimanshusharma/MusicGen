# Quickstart: MusicGen MVP

**Feature**: 001-musicgen
**Date**: 2026-03-17

## Prerequisites

- Python 3.12+
- Node.js 20+ and npm
- PostgreSQL 15+
- Redis 7+
- AWS account (for S3 and SES) or Supabase account
- Razorpay account (test mode for development)
- Google Cloud Console project (for OAuth credentials)
- Suno AI API key
- OpenAI API key

## Environment Setup

### 1. Clone and configure

```bash
git clone <repo-url>
cd MusicGen
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

### 2. Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Configure .env with:
# DATABASE_URL=postgresql://user:pass@localhost:5432/musicgen
# REDIS_URL=redis://localhost:6379/0
# GOOGLE_CLIENT_ID=<from Google Cloud Console>
# RAZORPAY_KEY_ID=<from Razorpay dashboard>
# RAZORPAY_KEY_SECRET=<from Razorpay dashboard>
# SUNO_API_KEY=<from Suno>
# OPENAI_API_KEY=<from OpenAI>
# AWS_ACCESS_KEY_ID=<for S3>
# AWS_SECRET_ACCESS_KEY=<for S3>
# S3_BUCKET_NAME=musicgen-songs

# Run database migrations
alembic upgrade head

# Seed categories
python -m app.scripts.seed_categories

# Start the backend
uvicorn app.main:app --reload --port 8000
```

### 3. Start Celery Worker

```bash
# In a separate terminal (backend/ directory)
celery -A app.tasks worker --loglevel=info --concurrency=4
```

### 4. Frontend Setup

```bash
cd frontend
npm install

# Configure .env with:
# NEXT_PUBLIC_API_URL=http://localhost:8000
# NEXT_PUBLIC_GOOGLE_CLIENT_ID=<same as backend>
# NEXTAUTH_SECRET=<random secret>
# NEXTAUTH_URL=http://localhost:3000

npm run dev
```

### 5. Verify Setup

1. Open http://localhost:3000
2. Verify Hero section loads with "Turn Your Story Into a Song"
3. Verify category buckets display with sample songs
4. Click "Create Your Song" → verify form loads
5. Sign in with Google → verify SSO flow
6. Complete a test payment in Razorpay test mode
7. Verify lyrics generation and real-time progress indicator
8. Verify email notification arrives after music generation

## Common Issues

| Issue | Solution |
|-------|----------|
| Redis connection refused | Ensure Redis is running: `redis-server` |
| Celery tasks not picked up | Check Redis URL matches in both app and Celery config |
| Google SSO redirect error | Verify `GOOGLE_CLIENT_ID` and allowed redirect URIs in Google Console |
| Razorpay test payment failing | Ensure test mode keys are used, not live keys |
| S3 upload permission denied | Verify IAM permissions for the S3 bucket |
