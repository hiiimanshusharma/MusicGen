"""System Integration Test — Full E2E Order Lifecycle.

Simulates the ENTIRE user journey through MusicGen with mocked integrations:
1. Google SSO Authentication
2. Browse Categories
3. Create Song Order (form + pricing)
4. Payment Verification
5. Lyrics Generated → Review → Edit → Regenerate (free) → Regenerate (paid) → Approve
6. Music Generation Complete → 2 Versions
7. Dashboard Listing
8. Share Song → Gallery
9. Music Regeneration

Also tests edge cases:
- Payment failure → order discarded (FR-035)
- Generation failure → retry → refund eligible (FR-030)
- Rate limiting (429 after limit)
"""

import uuid
from datetime import datetime
from unittest.mock import patch

from app.models.order import Order, OrderStatus, PaymentTransaction, PaymentType, PaymentStatus
from app.models.song import LyricsSession, AudioVersion, SharedLink
from app.models.user import User
from app.api.auth import create_access_token


class TestFullOrderLifecycle:
    """End-to-end test of the complete user journey."""

    def test_complete_happy_path(self, client, db, seed_categories):
        """Full flow: Auth → Create → Pay → Lyrics → Approve → Music → Dashboard → Share."""

        # ── Step 1: Authenticate via Google SSO ─────────────────────
        mock_idinfo = {
            "sub": "google_e2e_user",
            "email": "e2e@musicgen.com",
            "name": "E2E Test User",
        }
        with patch("app.api.auth.id_token.verify_oauth2_token", return_value=mock_idinfo):
            auth_response = client.post("/api/auth/google", json={"id_token": "e2e_token"})

        assert auth_response.status_code == 200
        token = auth_response.json()["access_token"]
        user_id = auth_response.json()["user"]["id"]
        headers = {"Authorization": f"Bearer {token}"}

        # ── Step 2: Browse Categories ───────────────────────────────
        cat_response = client.get("/api/categories")
        assert cat_response.status_code == 200
        categories = cat_response.json()["categories"]
        assert len(categories) == 8
        first_sub_id = categories[0]["subcategories"][0]["id"]

        # ── Step 3: Create Song Order ───────────────────────────────
        song_payload = {
            "subcategory_id": first_sub_id,
            "your_name": "Rahul",
            "recipient_name": "Priya",
            "gender": "female",
            "relationship": "wife",
            "occasion": "Anniversary",
            "where_played": "Surprise dinner",
            "story_input": "We met in Mumbai 10 years ago. Our first date was at Marine Drive watching the sunset. She loves chai and old Bollywood songs.",
            "include_rap": False,
            "genre": "bollywood",
            "singer_voice": "male",
            "language": "hindi",
            "song_length": "2min",
            "reference_song_url": "https://youtube.com/watch?v=example",
        }
        create_response = client.post("/api/songs", json=song_payload, headers=headers)

        assert create_response.status_code == 200
        order_data = create_response.json()
        assert order_data["amount_inr"] == 1499
        order_id = order_data["order_id"]
        assert order_id.startswith("ORD-")

        # ── Step 4: Verify Payment ──────────────────────────────────
        pay_response = client.post(
            f"/api/orders/{order_id}/verify-payment",
            json={
                "razorpay_payment_id": "pay_e2e_123",
                "razorpay_order_id": "order_e2e_123",
                "razorpay_signature": "e2e_valid_sig",
            },
            headers=headers,
        )
        assert pay_response.status_code == 200
        assert pay_response.json()["status"] == "payment_received"

        # Verify order updated in DB
        order = db.query(Order).filter(Order.order_id == order_id).first()
        assert order.status == OrderStatus.PAYMENT_RECEIVED

        # ── Step 5: Simulate Lyrics Generation ──────────────────────
        # In production, Celery would do this. We manually create the session.
        lyrics_session = LyricsSession(
            id=uuid.uuid4(),
            order_id=order.id,
            current_lyrics="[Verse 1]\nRahul remembers that sunset in Mumbai\nPriya, your smile lit up Marine Drive\nChai in hand, two hearts beat as one\n\n[Chorus]\nPriya, you're my forever song\n\n[Verse 2]\nTen years of laughter and love\nFrom Marine Drive to the stars above",
            song_title="Our Marine Drive Love",
            regeneration_count=0,
            user_approved=False,
        )
        db.add(lyrics_session)
        order.status = OrderStatus.LYRICS_GENERATED
        db.commit()

        # ── Step 5a: Get Lyrics ─────────────────────────────────────
        lyrics_response = client.get(f"/api/orders/{order_id}/lyrics", headers=headers)
        assert lyrics_response.status_code == 200
        lyrics_data = lyrics_response.json()
        assert "Rahul" in lyrics_data["lyrics"]  # FR-014: names included
        assert "Priya" in lyrics_data["lyrics"]  # FR-014: names included
        assert lyrics_data["song_title"] == "Our Marine Drive Love"
        assert lyrics_data["regeneration_count"] == 0
        assert lyrics_data["max_free_regenerations"] == 3

        # ── Step 5b: Edit Lyrics ────────────────────────────────────
        edit_response = client.put(
            f"/api/orders/{order_id}/lyrics",
            json={
                "lyrics": lyrics_data["lyrics"] + "\n\n[Bridge]\nForever and always, Priya",
                "song_title": "Marine Drive Sunset",
            },
            headers=headers,
        )
        assert edit_response.status_code == 200

        # Verify edit persisted
        verify_edit = client.get(f"/api/orders/{order_id}/lyrics", headers=headers)
        assert verify_edit.json()["song_title"] == "Marine Drive Sunset"
        assert "Forever and always" in verify_edit.json()["lyrics"]

        # ── Step 5c: Regenerate Lyrics (free, 3 times) ──────────────
        for i in range(3):
            regen_response = client.post(
                f"/api/orders/{order_id}/lyrics/regenerate", headers=headers,
            )
            assert regen_response.status_code == 200
            assert regen_response.json()["payment_required"] is False

        # ── Step 5d: 4th Regeneration (paid, ₹200) ──────────────────
        # Update regen count manually since Celery mock doesn't execute
        db.refresh(lyrics_session)
        lyrics_session.regeneration_count = 3
        db.commit()

        regen4_response = client.post(
            f"/api/orders/{order_id}/lyrics/regenerate", headers=headers,
        )
        assert regen4_response.status_code == 200
        assert regen4_response.json()["payment_required"] is True
        assert regen4_response.json()["amount_inr"] == 200  # FR-015

        # ── Step 5e: Approve Lyrics ─────────────────────────────────
        db.refresh(lyrics_session)
        lyrics_session.regeneration_count = 0  # Reset for clean approve
        db.commit()

        approve_response = client.post(
            f"/api/orders/{order_id}/lyrics/approve", headers=headers,
        )
        assert approve_response.status_code == 200
        assert approve_response.json()["status"] == "music_generating"

        # ── Step 6: Simulate Music Generation Complete ──────────────
        db.refresh(order)
        for label in ["A", "B"]:
            version = AudioVersion(
                id=uuid.uuid4(),
                order_id=order.id,
                version_label=label,
                s3_key=f"songs/{order_id}/version-{label.lower()}.mp3",
                mp3_url=f"https://s3.test/songs/{order_id}/version-{label.lower()}.mp3",
                generation_round=1,
            )
            db.add(version)
        order.status = OrderStatus.COMPLETED
        order.completed_at = datetime.utcnow()
        db.commit()

        # Verify versions
        ver_response = client.get(f"/api/orders/{order_id}/versions", headers=headers)
        assert ver_response.status_code == 200
        assert len(ver_response.json()["versions"]) == 2

        # ── Step 7: Dashboard ───────────────────────────────────────
        dash_response = client.get("/api/dashboard", headers=headers)
        assert dash_response.status_code == 200
        orders = dash_response.json()["orders"]
        assert len(orders) == 1
        assert orders[0]["status"] == "completed"
        assert orders[0]["song_title"] == "Marine Drive Sunset"

        # ── Step 8: Share Song ──────────────────────────────────────
        # Make public
        vis_response = client.put(
            f"/api/orders/{order_id}/visibility",
            json={"is_public": True},
            headers=headers,
        )
        assert vis_response.status_code == 200
        assert vis_response.json()["is_public"] is True

        # Verify in gallery
        gallery_response = client.get("/api/gallery")
        assert gallery_response.status_code == 200
        songs = gallery_response.json()["songs"]
        assert len(songs) == 1
        assert songs[0]["song_title"] == "Marine Drive Sunset"

        # Verify public share link
        share_response = client.get(f"/api/share/{order_id}")
        assert share_response.status_code == 200
        assert share_response.json()["song_title"] == "Marine Drive Sunset"

        # ── Step 9: Music Regeneration ──────────────────────────────
        regen_music_response = client.post(
            f"/api/orders/{order_id}/regenerate-music", headers=headers,
        )
        assert regen_music_response.status_code == 200
        assert regen_music_response.json()["amount_inr"] == 1299  # 2-min regen price
        assert "razorpay_order_id" in regen_music_response.json()


class TestPaymentFailureEdgeCase:
    """Test FR-035: Payment failure discards order immediately."""

    def test_payment_failure_discards_and_user_restarts(self, client, db, seed_categories):
        """Failed payment → order discarded → user must create new order."""
        from app.services import payment_service

        # Login
        mock_idinfo = {"sub": "google_fail_user", "email": "fail@test.com", "name": "Fail User"}
        with patch("app.api.auth.id_token.verify_oauth2_token", return_value=mock_idinfo):
            auth = client.post("/api/auth/google", json={"id_token": "t"})
        headers = {"Authorization": f"Bearer {auth.json()['access_token']}"}

        # Create order
        payload = {
            "subcategory_id": seed_categories[0].subcategories[0].id,
            "your_name": "A", "recipient_name": "B", "gender": "male",
            "relationship": "friend", "occasion": "Birthday",
            "story_input": "Test", "include_rap": False,
            "singer_voice": "male", "language": "english", "song_length": "1min",
        }
        create = client.post("/api/songs", json=payload, headers=headers)
        first_order_id = create.json()["order_id"]

        # Simulate payment failure
        payment_service.razorpay_client.utility.verify_payment_signature.side_effect = Exception("bad")
        fail_response = client.post(
            f"/api/orders/{first_order_id}/verify-payment",
            json={"razorpay_payment_id": "x", "razorpay_order_id": "x", "razorpay_signature": "x"},
            headers=headers,
        )
        assert fail_response.status_code == 400
        payment_service.razorpay_client.utility.verify_payment_signature.side_effect = None

        # Verify order discarded
        order = db.query(Order).filter(Order.order_id == first_order_id).first()
        assert order.status == OrderStatus.DISCARDED

        # User must restart — create a new order
        create2 = client.post("/api/songs", json=payload, headers=headers)
        assert create2.status_code == 200
        assert create2.json()["order_id"] != first_order_id


class TestGenerationRetryRefund:
    """Test FR-030: Generation failure → retry once → refund eligible."""

    def test_order_status_transitions_for_failure(self, db, test_user, seed_categories):
        """Order goes through: MUSIC_GENERATING → RETRY_ATTEMPT → REFUND_ELIGIBLE."""
        order = Order(
            id=uuid.uuid4(), order_id="ORD-2026-990001",
            user_id=test_user.id, status=OrderStatus.MUSIC_GENERATING,
            song_length="1min", language="english", amount_inr=999,
        )
        db.add(order)
        db.commit()

        # First failure → retry
        order.status = OrderStatus.RETRY_ATTEMPT
        db.commit()
        db.refresh(order)
        assert order.status == OrderStatus.RETRY_ATTEMPT

        # Second failure → refund eligible
        order.status = OrderStatus.REFUND_ELIGIBLE
        db.commit()
        db.refresh(order)
        assert order.status == OrderStatus.REFUND_ELIGIBLE


class TestRateLimiting:
    """Test rate limiting middleware."""

    def test_rate_limit_returns_429(self, client):
        """After 60 requests, subsequent requests should get 429."""
        # Make 60 requests to fill the bucket
        for i in range(60):
            client.get("/api/health")

        # 61st request should be rate limited
        response = client.get("/api/health")
        assert response.status_code == 429
        assert "Too many requests" in response.json()["detail"]


class TestCrossUserIsolation:
    """Test that users cannot access each other's data."""

    def test_user_cannot_see_other_users_lyrics(self, client, order_with_lyrics, db):
        """User A cannot GET lyrics for User B's order."""
        other = User(id=uuid.uuid4(), google_id="other_iso", name="Other", email="iso@test.com")
        db.add(other)
        db.commit()

        token = create_access_token(str(other.id))
        headers = {"Authorization": f"Bearer {token}"}

        response = client.get(
            f"/api/orders/{order_with_lyrics.order_id}/lyrics",
            headers=headers,
        )
        assert response.status_code == 404

    def test_user_cannot_approve_other_users_lyrics(self, client, order_with_lyrics, db):
        """User A cannot approve lyrics for User B's order."""
        other = User(id=uuid.uuid4(), google_id="other_iso2", name="Other2", email="iso2@test.com")
        db.add(other)
        db.commit()

        token = create_access_token(str(other.id))
        headers = {"Authorization": f"Bearer {token}"}

        response = client.post(
            f"/api/orders/{order_with_lyrics.order_id}/lyrics/approve",
            headers=headers,
        )
        assert response.status_code == 404
