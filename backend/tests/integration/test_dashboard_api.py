"""Integration tests for Dashboard and Gallery API.

Tests:
- GET /api/dashboard — user's orders listing (FR-025)
- Empty state for new users (FR-034)
- GET /api/gallery — public songs only (FR-028)
"""

import uuid
from datetime import datetime

from app.models.order import Order, OrderStatus
from app.models.song import LyricsSession, AudioVersion, SharedLink


class TestDashboardAPI:
    def test_dashboard_returns_user_orders(self, client, auth_headers, completed_order):
        """GET /api/dashboard returns orders with all required fields (FR-025)."""
        response = client.get("/api/dashboard", headers=auth_headers)

        assert response.status_code == 200
        data = response.json()
        assert "orders" in data
        assert len(data["orders"]) == 1

        order = data["orders"][0]
        assert order["order_id"] == completed_order.order_id
        assert order["status"] == "completed"
        assert order["song_title"] == "Our Love Song"
        assert "song_length" in order
        assert "amount_inr" in order
        assert "created_at" in order
        assert "versions" in order

    def test_dashboard_includes_versions(self, client, auth_headers, completed_order):
        """Dashboard orders should include audio version labels."""
        response = client.get("/api/dashboard", headers=auth_headers)
        order = response.json()["orders"][0]

        assert len(order["versions"]) == 2
        labels = [v["version_label"] for v in order["versions"]]
        assert "A" in labels
        assert "B" in labels

    def test_dashboard_empty_state(self, client, auth_headers, test_user):
        """New user with no orders should get empty list (FR-034)."""
        response = client.get("/api/dashboard", headers=auth_headers)

        assert response.status_code == 200
        assert response.json()["orders"] == []

    def test_dashboard_multiple_orders(self, client, auth_headers, create_order, db):
        """Dashboard shows all user's orders ordered by created_at desc."""
        order1 = create_order(song_length="1min", status=OrderStatus.COMPLETED)
        # Add lyrics for order1
        ls = LyricsSession(id=uuid.uuid4(), order_id=order1.id,
                           song_title="Song 1", regeneration_count=0, user_approved=True)
        db.add(ls)

        order2 = create_order(song_length="3min", status=OrderStatus.PENDING_PAYMENT)
        db.commit()

        response = client.get("/api/dashboard", headers=auth_headers)
        assert len(response.json()["orders"]) == 2

    def test_dashboard_no_auth(self, client):
        """Dashboard requires authentication."""
        response = client.get("/api/dashboard")
        assert response.status_code == 401

    def test_dashboard_does_not_show_other_users_orders(self, client, completed_order, db):
        """Dashboard should only show current user's orders."""
        from app.models.user import User
        from app.api.auth import create_access_token

        other = User(id=uuid.uuid4(), google_id="other_g_2", name="Other", email="other2@test.com")
        db.add(other)
        db.commit()

        token = create_access_token(str(other.id))
        headers = {"Authorization": f"Bearer {token}"}

        response = client.get("/api/dashboard", headers=headers)
        assert response.json()["orders"] == []


class TestGalleryAPI:
    def test_gallery_returns_public_songs(self, client, completed_order, db, test_user):
        """GET /api/gallery returns only public songs (FR-028)."""
        # Make song public
        link = SharedLink(id=uuid.uuid4(), order_id=completed_order.id,
                          user_id=test_user.id, is_public=True)
        db.add(link)
        db.commit()

        response = client.get("/api/gallery")

        assert response.status_code == 200
        data = response.json()
        assert len(data["songs"]) == 1
        assert data["songs"][0]["order_id"] == completed_order.order_id
        assert data["songs"][0]["song_title"] == "Our Love Song"

    def test_gallery_excludes_private_songs(self, client, completed_order, db, test_user):
        """Private songs should not appear in gallery."""
        link = SharedLink(id=uuid.uuid4(), order_id=completed_order.id,
                          user_id=test_user.id, is_public=False)
        db.add(link)
        db.commit()

        response = client.get("/api/gallery")
        assert response.json()["songs"] == []

    def test_gallery_no_auth_required(self, client):
        """Gallery is a public endpoint, no auth needed."""
        response = client.get("/api/gallery")
        assert response.status_code == 200

    def test_gallery_song_has_creator_name(self, client, completed_order, db, test_user):
        """Gallery items should show creator name."""
        link = SharedLink(id=uuid.uuid4(), order_id=completed_order.id,
                          user_id=test_user.id, is_public=True)
        db.add(link)
        db.commit()

        response = client.get("/api/gallery")
        song = response.json()["songs"][0]
        assert song["creator_name"] == "Test User"
