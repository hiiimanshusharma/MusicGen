"""Integration tests for Categories API.

Tests:
- GET /api/categories returns all 8 buckets (FR-004)
- Category structure with subcategories (FR-005)
- Ordering by display_order
"""


class TestCategoriesAPI:
    def test_get_categories_returns_all_buckets(self, client, seed_categories):
        """GET /api/categories should return all 8 category buckets (FR-004)."""
        response = client.get("/api/categories")

        assert response.status_code == 200
        data = response.json()
        assert "categories" in data
        assert len(data["categories"]) == 8

    def test_category_names_match_spec(self, client, seed_categories):
        """All 8 category bucket names must match FR-004 spec."""
        response = client.get("/api/categories")
        names = [c["name"] for c in response.json()["categories"]]

        expected = [
            "Romantic Moments",
            "Pre-Wedding Ceremonies",
            "Wedding Ceremonies",
            "Post Wedding",
            "Birthdays & Celebrations",
            "Family Moments",
            "Emotional & Personal",
            "Rap Song",
        ]
        assert names == expected

    def test_category_has_subcategories(self, client, seed_categories):
        """Each category should have subcategories (FR-004)."""
        response = client.get("/api/categories")
        categories = response.json()["categories"]

        for cat in categories:
            assert "subcategories" in cat
            assert len(cat["subcategories"]) > 0, f"{cat['name']} has no subcategories"

    def test_category_structure_fields(self, client, seed_categories):
        """Category card must have: name, illustration, sample song (FR-005)."""
        response = client.get("/api/categories")
        cat = response.json()["categories"][0]

        assert "id" in cat
        assert "name" in cat
        assert "illustration_url" in cat
        assert "sample_song_url" in cat
        assert "subcategories" in cat

    def test_subcategory_structure(self, client, seed_categories):
        """Sub-categories must have id and name."""
        response = client.get("/api/categories")
        sub = response.json()["categories"][0]["subcategories"][0]

        assert "id" in sub
        assert "name" in sub

    def test_categories_ordered_by_display_order(self, client, seed_categories):
        """Categories should be returned in display_order."""
        response = client.get("/api/categories")
        categories = response.json()["categories"]
        # First should be "Romantic Moments" (order=1), last "Rap Song" (order=8)
        assert categories[0]["name"] == "Romantic Moments"
        assert categories[-1]["name"] == "Rap Song"

    def test_empty_categories(self, client):
        """GET /api/categories with no data returns empty list."""
        response = client.get("/api/categories")
        assert response.status_code == 200
        assert response.json() == {"categories": []}
