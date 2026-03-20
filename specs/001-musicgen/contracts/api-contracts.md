# API Contracts: MusicGen MVP

**Feature**: 001-musicgen
**Date**: 2026-03-17

## Authentication

### POST /api/auth/google
Google SSO callback endpoint.

**Request**:
```json
{
  "id_token": "string (Google ID token)"
}
```

**Response** (200):
```json
{
  "user": {
    "id": "uuid",
    "name": "string",
    "email": "string"
  },
  "access_token": "string (JWT)"
}
```

---

## Categories

### GET /api/categories
Returns all category buckets with sub-categories.

**Response** (200):
```json
{
  "categories": [
    {
      "id": 1,
      "name": "Romantic Moments",
      "illustration_url": "string",
      "sample_song_url": "string",
      "subcategories": [
        { "id": 1, "name": "Proposal Song" },
        { "id": 2, "name": "Love Confession" }
      ]
    }
  ]
}
```

---

## Song Creation

### POST /api/songs
Create a song order (requires auth). Triggers payment flow.

**Request**:
```json
{
  "subcategory_id": 1,
  "your_name": "string",
  "recipient_name": "string",
  "gender": "male|female|other",
  "relationship": "string",
  "occasion": "string",
  "where_played": "string",
  "story_input": "string",
  "include_rap": true,
  "genre": "string|null",
  "singer_voice": "male|female|duet",
  "language": "english|hindi|punjabi|tamil|telugu|spanish",
  "song_length": "1min|2min|3min",
  "reference_song_url": "string|null"
}
```

**Response** (201):
```json
{
  "order_id": "ORD-2026-000384",
  "amount_inr": 999,
  "razorpay_order_id": "string",
  "status": "pending_payment"
}
```

---

## Payment

### POST /api/orders/{order_id}/verify-payment
Verify Razorpay payment and start lyrics generation.

**Request**:
```json
{
  "razorpay_payment_id": "string",
  "razorpay_signature": "string"
}
```

**Response** (200):
```json
{
  "order_id": "ORD-2026-000384",
  "status": "payment_received",
  "message": "Lyrics generation started"
}
```

**Error** (400): Payment verification failed → order discarded.

---

## Lyrics

### GET /api/orders/{order_id}/lyrics
Get current lyrics for an order.

**Response** (200):
```json
{
  "lyrics": "string",
  "song_title": "string",
  "regeneration_count": 0,
  "max_free_regenerations": 3,
  "user_approved": false
}
```

### POST /api/orders/{order_id}/lyrics/regenerate
Regenerate lyrics (free for first 3, ₹200 after).

**Response** (200):
```json
{
  "lyrics": "string (new version)",
  "song_title": "string",
  "regeneration_count": 1,
  "payment_required": false
}
```

**Response** (402 - when count > 3):
```json
{
  "payment_required": true,
  "amount_inr": 200,
  "razorpay_order_id": "string"
}
```

### PUT /api/orders/{order_id}/lyrics
Edit lyrics or title manually.

**Request**:
```json
{
  "lyrics": "string",
  "song_title": "string"
}
```

### POST /api/orders/{order_id}/lyrics/approve
Approve lyrics and start music generation.

**Response** (200):
```json
{
  "order_id": "ORD-2026-000384",
  "status": "music_generating",
  "message": "Music generation started"
}
```

---

## Music & Versions

### GET /api/orders/{order_id}/versions
Get all audio versions for an order.

**Response** (200):
```json
{
  "versions": [
    {
      "version_label": "A",
      "mp3_url": "string",
      "generation_round": 1,
      "created_at": "2026-03-17T12:00:00Z"
    }
  ]
}
```

### POST /api/orders/{order_id}/regenerate-music
Request paid music regeneration.

**Response** (200):
```json
{
  "razorpay_order_id": "string",
  "amount_inr": 799,
  "message": "Pay to regenerate music"
}
```

---

## Dashboard

### GET /api/dashboard
Get all user's songs (requires auth).

**Response** (200):
```json
{
  "songs": [
    {
      "order_id": "ORD-2026-000384",
      "song_title": "string",
      "song_length": "2min",
      "language": "hindi",
      "status": "completed",
      "created_at": "2026-03-17T12:00:00Z",
      "is_public": false
    }
  ]
}
```

---

## Sharing

### PUT /api/orders/{order_id}/visibility
Toggle public visibility.

**Request**:
```json
{
  "is_public": true
}
```

### GET /api/gallery
Get public songs for the gallery.

**Response** (200):
```json
{
  "trending": [...],
  "recently_created": [...]
}
```

---

## Download

### GET /api/orders/{order_id}/versions/{version_label}/download
Download MP3 file with branded metadata.

**Response** (200): Binary MP3 file stream with headers:
- `Content-Type: audio/mpeg`
- `Content-Disposition: attachment; filename="song-title-version-a.mp3"`

---

## Progress (Real-time)

### GET /api/orders/{order_id}/progress
SSE (Server-Sent Events) endpoint for real-time progress.

**Event stream**:
```text
data: {"stage": "generating_lyrics", "message": "Generating lyrics…"}
data: {"stage": "composing_music", "message": "Composing music…"}
data: {"stage": "finalizing", "message": "Finalizing…"}
data: {"stage": "completed", "message": "Your song is ready!"}
```
