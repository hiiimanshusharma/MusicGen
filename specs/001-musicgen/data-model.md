# Data Model: MusicGen MVP

**Feature**: 001-musicgen
**Date**: 2026-03-17

## Entity Relationship Overview

```mermaid
erDiagram
    User ||--o{ Order : places
    Order ||--|| SongRequest : contains
    Order ||--|| LyricsSession : has
    Order ||--o{ AudioVersion : generates
    Order ||--o{ PaymentTransaction : records
    Category ||--o{ SubCategory : contains
    User ||--o{ SharedLink : creates

    User {
        uuid id PK
        string google_id UK
        string name
        string email UK
        timestamp created_at
    }

    Category {
        int id PK
        string name
        string illustration_url
        string sample_song_url
        int display_order
    }

    SubCategory {
        int id PK
        int category_id FK
        string name
        int display_order
    }

    SongRequest {
        uuid id PK
        uuid order_id FK
        string your_name
        string recipient_name
        string gender
        string relationship
        string occasion
        string where_played
        text story_input
        boolean include_rap
        string genre
        string singer_voice
        string language
        string song_length
        string reference_song_url
        int subcategory_id FK
    }

    Order {
        uuid id PK
        string order_id UK
        uuid user_id FK
        string status
        string song_length
        string language
        int amount_inr
        timestamp created_at
        timestamp completed_at
    }

    LyricsSession {
        uuid id PK
        uuid order_id FK
        text current_lyrics
        string song_title
        int regeneration_count
        boolean user_approved
        timestamp created_at
        timestamp updated_at
    }

    AudioVersion {
        uuid id PK
        uuid order_id FK
        string version_label
        string s3_key
        string mp3_url
        int generation_round
        timestamp created_at
    }

    PaymentTransaction {
        uuid id PK
        uuid order_id FK
        string razorpay_payment_id
        string payment_method
        int amount_inr
        string status
        string type
        timestamp created_at
    }

    SharedLink {
        uuid id PK
        uuid order_id FK
        uuid user_id FK
        boolean is_public
        timestamp created_at
    }
```

## Entity Details

### User
- **Identity**: `google_id` is unique; used for SSO login mapping
- **Fields stored per FR-010**: user_id, google_id, name, email, created_at

### Category & SubCategory
- 8 category buckets with 70+ sub-categories (per FR-004)
- Seed data; rarely changes after initial setup
- Each category has an illustration and sample song for card display (FR-005)

### SongRequest
- Captures all form fields (FR-006 through FR-009)
- `include_rap` is boolean, NOT NULL (mandatory per spec)
- `genre`, `reference_song_url` are nullable (optional fields)
- `singer_voice` enum: male, female, duet
- `language` enum: english, hindi, punjabi, tamil, telugu, spanish
- `song_length` enum: 1min, 2min, 3min

### Order
- `order_id` format: ORD-YYYY-NNNNNN (per FR-017)
- **States** (per FR-018):
  - `pending_payment` → `payment_received` → `lyrics_generated` → `music_generating` → `completed`
  - Failure path: `music_generation_failed` → `retry_attempt` → `refund_eligible`
- On payment failure: order discarded immediately (FR-035)
- `amount_inr` based on song_length: 1min=999, 2min=1499, 3min=1999

### LyricsSession
- `regeneration_count` tracks free vs paid regenerations (FR-015)
  - 0-3: free regenerations
  - 4+: ₹200 per regeneration charged via separate PaymentTransaction
- `user_approved`: gates transition to music generation
- `song_title`: AI-generated, user-editable (FR-016)

### AudioVersion
- Each generation produces exactly 2 versions (FR-019)
- `version_label`: "A", "B", "C", "D", etc.
- `generation_round`: 1 = initial, 2+ = paid regenerations
- Regeneration pricing per FR-021: 1min=₹799, 2min=₹1299, 3min=₹1799
- `s3_key`: path in S3 bucket for the MP3 file

### PaymentTransaction
- `type` enum: initial_purchase, lyric_regeneration, music_regeneration
- `payment_method`: upi, card, netbanking, wallet
- `status`: pending, success, failed
- Links to Razorpay payment ID for reconciliation

### SharedLink
- `is_public` default: false (FR-027)
- Public URL format: site.com/s/{order_id}
- Only public songs appear in gallery (FR-028)

## State Transition Diagram

```mermaid
stateDiagram-v2
    [*] --> PendingPayment: User submits form
    PendingPayment --> Discarded: Payment fails (FR-035)
    PendingPayment --> PaymentReceived: Payment success
    PaymentReceived --> LyricsGenerated: AI generates lyrics
    LyricsGenerated --> LyricsGenerated: User edits/regenerates
    LyricsGenerated --> MusicGenerating: User approves lyrics
    MusicGenerating --> Completed: 2 versions generated
    MusicGenerating --> MusicGenerationFailed: AI provider fails
    MusicGenerationFailed --> RetryAttempt: Automatic retry
    RetryAttempt --> Completed: Retry succeeds
    RetryAttempt --> RefundEligible: Retry fails
    Completed --> MusicGenerating: Paid regeneration
```
