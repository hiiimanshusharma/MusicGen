# Graph Report - .  (2026-04-26)

## Corpus Check
- 85 files · ~30,769 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 471 nodes · 1623 edges · 13 communities detected
- Extraction: 27% EXTRACTED · 73% INFERRED · 0% AMBIGUOUS · INFERRED: 1182 edges (avg confidence: 0.54)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_Rationale Conftest Module|Rationale Conftest Module]]
- [[_COMMUNITY_Songs Rationale Module|Songs Rationale Module]]
- [[_COMMUNITY_Rationale Service Module|Rationale Service Module]]
- [[_COMMUNITY_Auth Rationale Module|Auth Rationale Module]]
- [[_COMMUNITY_Categories Share Module|Categories Share Module]]
- [[_COMMUNITY_Service Storage Module|Service Storage Module]]
- [[_COMMUNITY_Apirequest Approvelyrics Module|Apirequest Approvelyrics Module]]
- [[_COMMUNITY_Auth Rationale Module|Auth Rationale Module]]
- [[_COMMUNITY_Song Orderid Module|Song Orderid Module]]
- [[_COMMUNITY_Auth Gettoken Module|Auth Gettoken Module]]
- [[_COMMUNITY_Settings Basesettings Module|Settings Basesettings Module]]
- [[_COMMUNITY_Dashboard Get Module|Dashboard Get Module]]
- [[_COMMUNITY_Categories Get Module|Categories Get Module]]

## God Nodes (most connected - your core abstractions)
1. `OrderStatus` - 124 edges
2. `AudioVersion` - 119 edges
3. `LyricsSession` - 118 edges
4. `User` - 117 edges
5. `Order` - 114 edges
6. `SharedLink` - 109 edges
7. `PaymentTransaction` - 90 edges
8. `PaymentStatus` - 86 edges
9. `PaymentType` - 75 edges
10. `SongRequest` - 60 edges

## Surprising Connections (you probably didn't know these)
- `Return all category buckets with sub-categories (FR-004).      Response includes` --uses--> `Category`  [INFERRED]
  Y:\MusicGen\backend\app\api\categories.py → Y:\MusicGen\backend\app\models\category.py
- `Integration tests for Share API.  Tests: - GET /api/share/{order_id} — public so` --uses--> `SharedLink`  [INFERRED]
  Y:\MusicGen\backend\tests\integration\test_share_api.py → Y:\MusicGen\backend\app\models\song.py
- `GET /api/share/{order_id} returns song data for public song (FR-027).` --uses--> `SharedLink`  [INFERRED]
  Y:\MusicGen\backend\tests\integration\test_share_api.py → Y:\MusicGen\backend\app\models\song.py
- `GET /api/share/{id} for private song should return 404 (FR-027).` --uses--> `SharedLink`  [INFERRED]
  Y:\MusicGen\backend\tests\integration\test_share_api.py → Y:\MusicGen\backend\app\models\song.py
- `GET /api/share/{id} with no SharedLink returns 404.` --uses--> `SharedLink`  [INFERRED]
  Y:\MusicGen\backend\tests\integration\test_share_api.py → Y:\MusicGen\backend\app\models\song.py

## Communities

### Community 0 - "Rationale Conftest Module"
Cohesion: 0.12
Nodes (63): Base, Category, SubCategory, FakeCelery, FakeTask, Shared test fixtures for MusicGen backend tests.  Provides: - SQLite in-memory d, Create all tables before each test, drop after., Get a database session for direct DB operations in tests. (+55 more)

### Community 1 - "Songs Rationale Module"
Cohesion: 0.06
Nodes (53): generate_lyrics_task(), Celery task to generate lyrics after payment (FR-013).      Triggered after paym, generate_music_task(), Celery task for async music generation via Suno AI (FR-019, FR-030, FR-033)., OrderStatus, PyEnum, get_shared_song(), Public endpoint for shared song playback (FR-027).      No auth required — retur (+45 more)

### Community 2 - "Rationale Service Module"
Cohesion: 0.04
Nodes (63): BaseModel, Send an email using SMTP.      Returns True if sent successfully, False otherwis, Send order confirmation email after successful payment (FR-024)., Send 'Your Song is Ready' notification email (FR-024).      Subject: 'Your Song, send_email(), send_order_confirmation(), send_song_ready(), generate_order_id() (+55 more)

### Community 3 - "Auth Rationale Module"
Cohesion: 0.07
Nodes (33): AuthResponse, create_access_token(), get_current_user(), google_auth(), GoogleAuthRequest, Create JWT access token for authenticated user., Dependency to extract and verify the current user from JWT., Authenticate user via Google SSO (FR-010).      Verifies Google ID token, create (+25 more)

### Community 4 - "Categories Share Module"
Cohesion: 0.06
Nodes (25): generate_lyrics(), Generate lyrics using OpenAI LLM (FR-013, FR-014).      - Lyrics MUST include us, GET(), Integration tests for Categories API.  Tests: - GET /api/categories returns all, GET /api/categories should return all 8 category buckets (FR-004)., All 8 category bucket names must match FR-004 spec., Each category should have subcategories (FR-004)., Category card must have: name, illustration, sample song (FR-005). (+17 more)

### Community 5 - "Service Storage Module"
Cohesion: 0.14
Nodes (11): Apply platform branding metadata to an MP3 file.      Sets Title, Artist, Album,, tag_mp3_metadata(), generate_music(), Generate 2 music versions using Suno AI (FR-019).      Returns a list of 2 versi, download_version(), download_mp3(), generate_presigned_url(), Upload an MP3 file to S3 and return the public URL.      Args:         file_path (+3 more)

### Community 6 - "Apirequest Approvelyrics Module"
Cohesion: 0.27
Nodes (13): apiRequest(), approveLyrics(), createSong(), editLyrics(), getCategories(), getDashboard(), getGallery(), getLyrics() (+5 more)

### Community 7 - "Auth Rationale Module"
Cohesion: 0.17
Nodes (7): Integration tests for Auth API endpoints.  Tests: - POST /api/auth/google with m, POST /api/auth/google should create user and return JWT (FR-010)., POST /api/auth/google with existing google_id returns same user., POST /api/auth/google with invalid token should return 401., GET /api/health should return ok., TestGoogleAuth, TestJWTToken

### Community 8 - "Song Orderid Module"
Cohesion: 0.29
Nodes (2): fetchLyrics(), handleEditLyrics()

### Community 10 - "Auth Gettoken Module"
Cohesion: 0.4
Nodes (2): getToken(), isAuthenticated()

### Community 11 - "Settings Basesettings Module"
Cohesion: 0.5
Nodes (4): BaseSettings, Config, get_settings(), Settings

### Community 13 - "Dashboard Get Module"
Cohesion: 0.4
Nodes (4): get_dashboard(), get_gallery(), Get all orders for the authenticated user (FR-022, FR-023)., Return public songs for the community gallery (FR-025, FR-028).

### Community 15 - "Categories Get Module"
Cohesion: 0.67
Nodes (2): get_categories(), Return all category buckets with sub-categories (FR-004).      Response includes

## Knowledge Gaps
- **43 isolated node(s):** `Config`, `Send an email using SMTP.      Returns True if sent successfully, False otherwis`, `Send order confirmation email after successful payment (FR-024).`, `Send 'Your Song is Ready' notification email (FR-024).      Subject: 'Your Song`, `Generate lyrics using OpenAI LLM (FR-013, FR-014).      - Lyrics MUST include us` (+38 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **Thin community `Song Orderid Module`** (8 nodes): `page.tsx`, `fetchLyrics()`, `fetchVersions()`, `handleApproveLyrics()`, `handleEditLyrics()`, `handleRegenerateLyrics()`, `handleRegenerateMusic()`, `handleToggleVisibility()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Auth Gettoken Module`** (6 nodes): `getToken()`, `getUser()`, `isAuthenticated()`, `loginWithGoogle()`, `logout()`, `auth.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Categories Get Module`** (3 nodes): `categories.py`, `get_categories()`, `Return all category buckets with sub-categories (FR-004).      Response includes`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `GET()` connect `Categories Share Module` to `Songs Rationale Module`, `Rationale Service Module`, `Auth Rationale Module`, `Service Storage Module`, `Auth Rationale Module`?**
  _High betweenness centrality (0.127) - this node is a cross-community bridge._
- **Why does `AudioVersion` connect `Songs Rationale Module` to `Rationale Conftest Module`, `Rationale Service Module`, `Auth Rationale Module`, `Categories Share Module`, `Dashboard Get Module`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **Why does `OrderStatus` connect `Songs Rationale Module` to `Rationale Conftest Module`, `Rationale Service Module`, `Auth Rationale Module`, `Categories Share Module`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **Are the 121 inferred relationships involving `OrderStatus` (e.g. with `Base` and `VerifyPaymentRequest`) actually correct?**
  _`OrderStatus` has 121 INFERRED edges - model-reasoned connections that need verification._
- **Are the 116 inferred relationships involving `AudioVersion` (e.g. with `Base` and `Get all orders for the authenticated user (FR-022, FR-023).`) actually correct?**
  _`AudioVersion` has 116 INFERRED edges - model-reasoned connections that need verification._
- **Are the 115 inferred relationships involving `LyricsSession` (e.g. with `Base` and `CreateSongRequest`) actually correct?**
  _`LyricsSession` has 115 INFERRED edges - model-reasoned connections that need verification._
- **Are the 114 inferred relationships involving `User` (e.g. with `Base` and `GoogleAuthRequest`) actually correct?**
  _`User` has 114 INFERRED edges - model-reasoned connections that need verification._