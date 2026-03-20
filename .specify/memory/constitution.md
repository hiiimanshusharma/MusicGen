<!-- 
Sync Impact Report:
- Version change: 1.0.0 → 1.0.1 (Changed backend language to Python)
- Modified Principles: 
  - [PRINCIPLE_1_NAME] → I. User-Centric Experience
  - [PRINCIPLE_2_NAME] → II. High-Quality AI Integration
  - [PRINCIPLE_3_NAME] → III. Frictionless Payment & Authentication
  - [PRINCIPLE_4_NAME] → IV. Asynchronous Processing & Delivery
  - [PRINCIPLE_5_NAME] → V. Reliability & Failure Handling
- Added sections: Architecture & Stack Requirements, Business & Ownership Policies
- Removed sections: None
- Templates requiring updates:
  - ✅ y:\MusicGen\.specify\templates\plan-template.md 
  - ✅ y:\MusicGen\.specify\templates\spec-template.md
  - ✅ y:\MusicGen\.specify\templates\tasks-template.md
- Follow-up TODOs: None
-->

# MusicGen Constitution

## Core Principles

### I. User-Centric Experience
The platform must deliver a seamless, Netflix-style browsing experience. The end-to-end flow from category selection to song generation should be intuitive, and the platform MUST prioritize simplicity.

### II. High-Quality AI Integration
Integration with AI models (LLMs for lyrics, Suno AI for music) must be robust. Generated lyrics MUST inherently include user-provided details (names, memories) natively.

### III. Frictionless Payment & Authentication
The platform MUST adhere exclusively to Google SSO for authentication. Payments MUST be processed prior to generation, ensuring reliability across supported channels (Razorpay/Stripe, UPI, Card).

### IV. Asynchronous Processing & Delivery
Song generation is strictly asynchronous. The system MUST notify users via email when songs are ready. The user's dashboard MUST reflect clear processing stages (Processing, Ready, Failed).

### V. Reliability & Failure Handling
The system MUST gracefully handle external AI API failures through automatic retries. If generation fails after retries, users are eligible for refunds. A robust job queue system is highly recommended.

## Architecture & Stack Requirements

- **Frontend**: Next.js with Tailwind CSS MUST be used.
- **Backend**: Python.
- **Storage**: AWS S3 or Supabase (for MP3s and metadata).
- **AI Models**: LLM for lyrics, Suno API for music.
- **Payments**: Razorpay.
- **Authentication**: Google OAuth exclusively.

## Business & Ownership Policies

- **Ownership**: Users receive full, royalty-free, worldwide rights to generated audio.
- **Refund Policy**: Dissatisfaction with AI output DOES NOT qualify for refunds (paid regenerations must be used). Refunds are STRICTLY limited to technical generation failures.
- **Privacy**: Songs MUST be private by default. Public visibility is opt-in only.

## Governance

This Constitution supersedes all other documentation. All system designs, PRs, and flow changes MUST be reviewed for compliance with these principles. Changes to the core tech stack or primary user flows require an amendment to this document.

**Version**: 1.0.1 | **Ratified**: 2026-03-17 | **Last Amended**: 2026-03-17
