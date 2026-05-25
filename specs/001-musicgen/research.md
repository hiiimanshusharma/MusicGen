# Research: MusicGen MVP

**Feature**: 001-musicgen
**Date**: 2026-03-17

## AI Music Generation Provider

**Decision**: Suno AI API for music generation
**Rationale**: Suno is currently the leading AI music generation provider with the ability to produce high-quality, vocal tracks from lyrics. It natively returns 2 outputs per generation which aligns with our "Version A / Version B" requirement.
**Alternatives considered**:
- Udio: Strong alternative but less mature API support at the time of evaluation
- MusicGen (Meta): Open-source but requires self-hosting GPU infrastructure; not viable for MVP timeline
- AIVA: More suited for instrumental compositions; doesn't support vocal generation from lyrics

## AI Lyrics Generation Provider

**Decision**: OpenAI GPT-4 (or equivalent LLM) for lyrics generation
**Rationale**: Strong natural language generation with ability to embed names, transform raw memories/stories into poetic lyrics, and maintain genre/language awareness. Supports all 6 target languages.
**Alternatives considered**:
- Claude (Anthropic): Equally capable but OpenAI has broader prompt engineering ecosystem
- Open-source LLMs (LLaMA, Mistral): Require self-hosting; quality not sufficient for poetic lyric generation without heavy fine-tuning

## Backend Framework

**Decision**: FastAPI (Python)
**Rationale**: Constitution mandates Python backend. FastAPI provides async support, automatic OpenAPI docs, Pydantic validation, and excellent ecosystem for AI/ML integrations. Native async makes it well-suited for handling concurrent generation requests.
**Alternatives considered**:
- Django + DRF: Heavier; ORM overhead unnecessary when using async patterns; less native async support
- Flask: Lacks built-in validation and async; would require more boilerplate

## Task Queue System

**Decision**: Celery with Redis broker
**Rationale**: Constitution recommends a queue system for scaling. Celery is the standard Python task queue with robust retry logic, task chaining (lyrics → music), and Redis provides fast, lightweight brokering. Supports the 50 concurrent order requirement.
**Alternatives considered**:
- RQ (Redis Queue): Simpler but lacks advanced features like task chaining, rate limiting, and retry policies needed for AI provider integration
- Dramatiq: Good alternative but smaller community and fewer production deployment references
- AWS SQS + Lambda: Cloud-locked; adds deployment complexity for MVP

## Payment Gateway

**Decision**: Razorpay
**Rationale**: Constitution specifies Razorpay. Native INR support, covers all required methods (UPI, Card, Netbanking, Wallets), widely adopted in India, and has good developer documentation.
**Alternatives considered**:
- Stripe: Excellent globally but INR support and Indian payment methods (UPI) are secondary; Razorpay is preferred for India-first launch

## Authentication

**Decision**: Google OAuth 2.0 via NextAuth.js (frontend) + Python verification (backend)
**Rationale**: Constitution mandates Google SSO only. NextAuth.js provides seamless Google SSO integration on the frontend. Backend validates Google ID tokens for API security.
**Alternatives considered**:
- Firebase Auth: Adds a Firebase dependency; unnecessary when only Google SSO is needed
- Custom OAuth flow: More code, same result; NextAuth.js is battle-tested

## Storage

**Decision**: AWS S3 for MP3 files + PostgreSQL for relational data
**Rationale**: S3 provides scalable, durable object storage for audio files. PostgreSQL handles structured data (users, orders, lyrics sessions) with ACID compliance.
**Alternatives considered**:
- Supabase Storage: Viable alternative; simpler setup but less control over CDN and access patterns at scale
- MinIO: Self-hosted S3-compatible; unnecessary complexity for MVP

## Email Service

**Decision**: AWS SES or Resend
**Rationale**: MVP requires only 2 email types (Order Confirmation, Song Ready). AWS SES is cost-effective at scale. Resend offers simpler setup with better developer experience for MVP.
**Alternatives considered**:
- SendGrid: More expensive for MVP volumes
- Nodemailer (self-hosted SMTP): Reliability concerns; deliverability management burden

## MP3 Metadata Tagging

**Decision**: Mutagen (Python library)
**Rationale**: Mutagen is the standard Python library for reading/writing MP3 ID3 tags. Supports setting Title, Artist, Album, Year, and Genre fields as required by FR-026.
**Alternatives considered**:
- eyed3: Similar functionality but Mutagen has broader format support and better maintenance
- FFmpeg: Overkill for just metadata tagging
