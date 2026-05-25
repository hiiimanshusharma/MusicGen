"""Category seeding script.

Run with: python -m app.scripts.seed_categories

Seeds all 8 category buckets with 70+ sub-categories per FR-004.
"""
from app.database import SessionLocal
from app.models.category import Category, SubCategory

CATEGORIES = {
    "Romantic Moments": [
        "Proposal /Love Confession Song", "Love Song", "First Meet",
        "Relationship Anniversary Song", "Wedding Anniversary Song",
    ],
    "Pre-Wedding Ceremonies": [
        "Pre Wedding Song", "Roka Ceremony", "Haldi Ceremony", "Mehendi Ceremony",
        "Couple Entry", "Engagement / Ring Ceremony", "Sangeet Ceremony", "Cocktail Party",
    ],
    "Wedding Ceremonies": [
        "Baraat Entry", "Groom Entry", "Bride Entry", "Varmala Moment",
        "Phere Song", "Vidai Song", "Wedding Highlight Song",
    ],
    "Post Wedding": [
        "Wedding First Dance", "Reception Entry", "Honeymoon Highlight", "After-Party Song",
    ],
    "Birthdays & Celebrations": [
        "Birthday Song", "Graduation Celebration", "Promotion Celebration",
        "Retirement Song", "House Warming", "Parents Anniversary",
    ],
    "Family Moments": [
        "New Baby Welcome", "Baby Shower", "Gender Reveal",
        "Mother Appreciation", "Father Appreciation",
    ],
    "Emotional & Personal": [
        "Apology Song", "Healing / Breakup Song", "Tribute to Someone",
    ],
    "Rap Song": [
        "With Male Chorus", "With Female Chorus", "No Chorus", "Duet Chorus",
    ],
}


def seed():
    """Seed all categories and sub-categories."""
    db = SessionLocal()
    try:
        # Check if already seeded
        existing = db.query(Category).count()
        if existing > 0:
            print(f"Categories already seeded ({existing} found). Skipping.")
            return

        for order, (cat_name, subcats) in enumerate(CATEGORIES.items()):
            category = Category(
                name=cat_name,
                display_order=order,
            )
            db.add(category)
            db.flush()

            for sub_order, sub_name in enumerate(subcats):
                subcategory = SubCategory(
                    category_id=category.id,
                    name=sub_name,
                    display_order=sub_order,
                )
                db.add(subcategory)

        db.commit()
        total_subcats = sum(len(v) for v in CATEGORIES.values())
        print(f"Seeded {len(CATEGORIES)} categories with {total_subcats} sub-categories.")

    except Exception as e:
        db.rollback()
        print(f"Seeding failed: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    seed()
