"""Integration tests for Songs API.

Tests:
- POST /api/songs — song creation with pricing
- GET/PUT /api/orders/{id}/lyrics — lyrics CRUD
- POST /api/orders/{id}/lyrics/regenerate — free vs paid
- POST /api/orders/{id}/lyrics/approve — triggers music gen
- GET /api/orders/{id}/versions — audio versions
- POST /api/orders/{id}/regenerate-music — music regen
- PUT /api/orders/{id}/visibility — public/private toggle
"""

import uuid
from unittest.mock import patch, MagicMock

from app.models.order import OrderStatus
from app.models.song import LyricsSession, AudioVersion


class TestCreateSong:
    def test_create_song_success(self, client, auth_headers, test_user, seed_categories):
        """POST /api/songs creates order with correct pricing (FR-006 to FR-012)."""
        payload = {
            "subcategory_id": seed_categories[0].subcategories[0].id,
            "your_name": "Alice",
            "recipient_name": "Bob",
            "gender": "male",
            "relationship": "partner",
            "occasion": "Anniversary",
            "where_played": "Home",
            "story_input": "We met in college...",
            "include_rap": False,
            "genre": "pop",
            "singer_voice": "female",
            "language": "english",
            "song_length": "2min",
        }

        response = client.post("/api/songs", json=payload, headers=auth_headers)

        assert response.status_code == 200
        data = response.json()
        assert data["amount_inr"] == 1499  # 2-min pricing
        assert data["order_id"].startswith("ORD-")
        assert data["razorpay_order_id"] == "order_test_123456"
        assert data["status"] == "pending_payment"

    def test_create_song_1min_pricing(self, client, auth_headers, test_user, seed_categories):
        """1-minute song should cost ₹999 (FR-012)."""
        payload = {
            "subcategory_id": seed_categories[0].subcategories[0].id,
            "your_name": "X", "recipient_name": "Y", "gender": "male",
            "relationship": "friend", "occasion": "Birthday",
            "story_input": "Test", "include_rap": False,
            "singer_voice": "male", "language": "english", "song_length": "1min",
        }
        response = client.post("/api/songs", json=payload, headers=auth_headers)
        assert response.json()["amount_inr"] == 999

    def test_create_song_3min_pricing(self, client, auth_headers, test_user, seed_categories):
        """3-minute song should cost ₹1999 (FR-012)."""
        payload = {
            "subcategory_id": seed_categories[0].subcategories[0].id,
            "your_name": "X", "recipient_name": "Y", "gender": "female",
            "relationship": "sibling", "occasion": "Farewell",
            "story_input": "Story", "include_rap": True,
            "singer_voice": "duet", "language": "hindi", "song_length": "3min",
        }
        response = client.post("/api/songs", json=payload, headers=auth_headers)
        assert response.json()["amount_inr"] == 1999

    def test_create_song_no_auth_returns_401(self, client, seed_categories):
        """POST /api/songs without authentication should return 401."""
        payload = {
            "subcategory_id": 1, "your_name": "X", "recipient_name": "Y",
            "gender": "male", "relationship": "friend", "occasion": "Birthday",
            "story_input": "Test", "include_rap": False,
            "singer_voice": "male", "language": "english", "song_length": "1min",
        }
        response = client.post("/api/songs", json=payload)
        assert response.status_code == 401

    def test_create_song_with_optional_fields(self, client, auth_headers, test_user, seed_categories):
        """Optional genre and reference_song_url should be accepted (FR-009)."""
        payload = {
            "subcategory_id": seed_categories[0].subcategories[0].id,
            "your_name": "X", "recipient_name": "Y", "gender": "male",
            "relationship": "friend", "occasion": "Birthday",
            "story_input": "Test", "include_rap": True,
            "genre": "bollywood",
            "singer_voice": "male", "language": "hindi", "song_length": "2min",
            "reference_song_url": "https://youtube.com/watch?v=test",
        }
        response = client.post("/api/songs", json=payload, headers=auth_headers)
        assert response.status_code == 200


class TestLyricsEndpoints:
    def test_get_lyrics(self, client, auth_headers, order_with_lyrics):
        """GET /api/orders/{id}/lyrics returns generated lyrics (FR-013)."""
        response = client.get(
            f"/api/orders/{order_with_lyrics.order_id}/lyrics",
            headers=auth_headers,
        )

        assert response.status_code == 200
        data = response.json()
        assert "lyrics" in data
        assert "song_title" in data
        assert data["song_title"] == "Our Love Song"
        assert data["regeneration_count"] == 0
        assert data["max_free_regenerations"] == 3
        assert data["user_approved"] is False

    def test_get_lyrics_not_found(self, client, auth_headers, create_order):
        """GET lyrics for order without lyrics returns 404."""
        order = create_order(status=OrderStatus.PAYMENT_RECEIVED)
        response = client.get(
            f"/api/orders/{order.order_id}/lyrics",
            headers=auth_headers,
        )
        assert response.status_code == 404

    def test_edit_lyrics(self, client, auth_headers, order_with_lyrics):
        """PUT /api/orders/{id}/lyrics updates text and title (FR-015, FR-016)."""
        response = client.put(
            f"/api/orders/{order_with_lyrics.order_id}/lyrics",
            json={"lyrics": "Updated lyrics text", "song_title": "New Title"},
            headers=auth_headers,
        )

        assert response.status_code == 200
        assert response.json()["message"] == "Lyrics updated"

        # Verify update persisted
        get_response = client.get(
            f"/api/orders/{order_with_lyrics.order_id}/lyrics",
            headers=auth_headers,
        )
        assert get_response.json()["lyrics"] == "Updated lyrics text"
        assert get_response.json()["song_title"] == "New Title"

    def test_regenerate_lyrics_free(self, client, auth_headers, order_with_lyrics):
        """First 3 lyric regenerations should be free (FR-015)."""
        response = client.post(
            f"/api/orders/{order_with_lyrics.order_id}/lyrics/regenerate",
            headers=auth_headers,
        )

        assert response.status_code == 200
        data = response.json()
        assert data["payment_required"] is False
        assert "regeneration_count" in data

    def test_regenerate_lyrics_paid_after_3(self, client, auth_headers, order_with_lyrics, db):
        """4th lyric regeneration should require ₹200 payment (FR-015)."""
        # Set regeneration count to 3
        session = db.query(LyricsSession).filter(
            LyricsSession.order_id == order_with_lyrics.id
        ).first()
        session.regeneration_count = 3
        db.commit()

        response = client.post(
            f"/api/orders/{order_with_lyrics.order_id}/lyrics/regenerate",
            headers=auth_headers,
        )

        assert response.status_code == 200
        data = response.json()
        assert data["payment_required"] is True
        assert data["amount_inr"] == 200

    def test_approve_lyrics(self, client, auth_headers, order_with_lyrics):
        """POST /api/orders/{id}/lyrics/approve triggers music generation (FR-013)."""
        response = client.post(
            f"/api/orders/{order_with_lyrics.order_id}/lyrics/approve",
            headers=auth_headers,
        )

        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "music_generating"
        assert data["message"] == "Music generation started"


class TestVersionsEndpoints:
    def test_get_versions(self, client, auth_headers, completed_order):
        """GET /api/orders/{id}/versions returns A and B versions (FR-019)."""
        response = client.get(
            f"/api/orders/{completed_order.order_id}/versions",
            headers=auth_headers,
        )

        assert response.status_code == 200
        data = response.json()
        assert len(data["versions"]) == 2
        labels = [v["version_label"] for v in data["versions"]]
        assert "A" in labels
        assert "B" in labels

    def test_get_versions_empty(self, client, auth_headers, order_with_lyrics):
        """Order without versions returns empty list."""
        response = client.get(
            f"/api/orders/{order_with_lyrics.order_id}/versions",
            headers=auth_headers,
        )
        assert response.status_code == 200
        assert len(response.json()["versions"]) == 0


class TestMusicRegeneration:
    def test_regenerate_music_completed_order(self, client, auth_headers, completed_order):
        """POST /api/orders/{id}/regenerate-music returns correct pricing (FR-021)."""
        response = client.post(
            f"/api/orders/{completed_order.order_id}/regenerate-music",
            headers=auth_headers,
        )

        assert response.status_code == 200
        data = response.json()
        assert data["amount_inr"] == 1299  # 2-min regeneration price
        assert "razorpay_order_id" in data

    def test_regenerate_music_non_completed_order(self, client, auth_headers, order_with_lyrics):
        """Cannot regenerate music for non-completed order."""
        response = client.post(
            f"/api/orders/{order_with_lyrics.order_id}/regenerate-music",
            headers=auth_headers,
        )
        assert response.status_code == 400
        assert "completed" in response.json()["detail"].lower()


class TestVisibilityToggle:
    def test_toggle_visibility_public(self, client, auth_headers, completed_order):
        """PUT /api/orders/{id}/visibility can make song public (FR-027)."""
        response = client.put(
            f"/api/orders/{completed_order.order_id}/visibility",
            json={"is_public": True},
            headers=auth_headers,
        )

        assert response.status_code == 200
        assert response.json()["is_public"] is True

    def test_toggle_visibility_private(self, client, auth_headers, completed_order):
        """PUT /api/orders/{id}/visibility can make song private (FR-027)."""
        # First make public
        client.put(
            f"/api/orders/{completed_order.order_id}/visibility",
            json={"is_public": True},
            headers=auth_headers,
        )
        # Then make private
        response = client.put(
            f"/api/orders/{completed_order.order_id}/visibility",
            json={"is_public": False},
            headers=auth_headers,
        )
        assert response.status_code == 200
        assert response.json()["is_public"] is False
