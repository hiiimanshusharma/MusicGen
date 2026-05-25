"""Integration tests for Share API.

Tests:
- GET /api/share/{order_id} — public song access (FR-027)
- Private song returns 404
- Non-existent order returns 404
"""

import uuid

from app.models.song import SharedLink


class TestShareAPI:
    def test_share_public_song(self, client, completed_order, db, test_user):
        """GET /api/share/{order_id} returns song data for public song (FR-027)."""
        link = SharedLink(id=uuid.uuid4(), order_id=completed_order.id,
                          user_id=test_user.id, is_public=True)
        db.add(link)
        db.commit()

        response = client.get(f"/api/share/{completed_order.order_id}")

        assert response.status_code == 200
        data = response.json()
        assert data["order_id"] == completed_order.order_id
        assert data["song_title"] == "Our Love Song"
        assert data["creator_name"] == "Test User"
        assert len(data["versions"]) == 2

    def test_share_private_song_returns_404(self, client, completed_order, db, test_user):
        """GET /api/share/{id} for private song should return 404 (FR-027)."""
        link = SharedLink(id=uuid.uuid4(), order_id=completed_order.id,
                          user_id=test_user.id, is_public=False)
        db.add(link)
        db.commit()

        response = client.get(f"/api/share/{completed_order.order_id}")
        assert response.status_code == 404

    def test_share_no_link_returns_404(self, client, completed_order):
        """GET /api/share/{id} with no SharedLink returns 404."""
        response = client.get(f"/api/share/{completed_order.order_id}")
        assert response.status_code == 404

    def test_share_nonexistent_order(self, client):
        """GET /api/share/{id} for non-existent order returns 404."""
        response = client.get("/api/share/ORD-9999-999999")
        assert response.status_code == 404

    def test_share_no_auth_required(self, client, completed_order, db, test_user):
        """Share endpoint is public — no authentication needed."""
        link = SharedLink(id=uuid.uuid4(), order_id=completed_order.id,
                          user_id=test_user.id, is_public=True)
        db.add(link)
        db.commit()

        # No auth headers
        response = client.get(f"/api/share/{completed_order.order_id}")
        assert response.status_code == 200

    def test_share_includes_versions(self, client, completed_order, db, test_user):
        """Shared song should include audio versions."""
        link = SharedLink(id=uuid.uuid4(), order_id=completed_order.id,
                          user_id=test_user.id, is_public=True)
        db.add(link)
        db.commit()

        response = client.get(f"/api/share/{completed_order.order_id}")
        versions = response.json()["versions"]
        labels = [v["version_label"] for v in versions]
        assert "A" in labels
        assert "B" in labels
