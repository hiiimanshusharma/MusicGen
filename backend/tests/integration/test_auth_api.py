"""Integration tests for Auth API endpoints.

Tests:
- POST /api/auth/google with mocked ID token verification
- JWT token creation and validation
- Invalid token handling
"""

from unittest.mock import patch, MagicMock

from app.api.auth import create_access_token


class TestGoogleAuth:
    def test_google_auth_creates_user(self, client, db):
        """POST /api/auth/google should create user and return JWT (FR-010)."""
        mock_idinfo = {
            "sub": "google_new_user_123",
            "email": "newuser@gmail.com",
            "name": "New User",
        }

        with patch("app.api.auth.id_token.verify_oauth2_token", return_value=mock_idinfo):
            response = client.post("/api/auth/google", json={"id_token": "valid_test_token"})

        assert response.status_code == 200
        data = response.json()
        assert "access_token" in data
        assert data["user"]["email"] == "newuser@gmail.com"
        assert data["user"]["name"] == "New User"

    def test_google_auth_returns_existing_user(self, client, test_user, db):
        """POST /api/auth/google with existing google_id returns same user."""
        mock_idinfo = {
            "sub": test_user.google_id,
            "email": test_user.email,
            "name": test_user.name,
        }

        with patch("app.api.auth.id_token.verify_oauth2_token", return_value=mock_idinfo):
            response = client.post("/api/auth/google", json={"id_token": "valid_token"})

        assert response.status_code == 200
        data = response.json()
        assert data["user"]["email"] == test_user.email

    def test_google_auth_invalid_token(self, client):
        """POST /api/auth/google with invalid token should return 401."""
        with patch(
            "app.api.auth.id_token.verify_oauth2_token",
            side_effect=ValueError("Invalid token"),
        ):
            response = client.post("/api/auth/google", json={"id_token": "bad_token"})

        assert response.status_code == 401
        assert "Invalid Google ID token" in response.json()["detail"]


class TestJWTToken:
    def test_create_access_token_format(self, test_user):
        """JWT is a valid string token."""
        token = create_access_token(str(test_user.id))
        assert isinstance(token, str)
        assert len(token) > 0
        assert token.count(".") == 2  # JWT has 3 parts

    def test_health_check(self, client):
        """GET /api/health should return ok."""
        response = client.get("/api/health")
        assert response.status_code == 200
        assert response.json() == {"status": "ok", "service": "musicgen-api"}
