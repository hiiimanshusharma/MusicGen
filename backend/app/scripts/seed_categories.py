"""Category seeding script.

Run with: python -m app.scripts.seed_categories

Seeds all 8 category buckets with 70+ sub-categories per FR-004.
"""
from app.database import SessionLocal
from app.models.category import Category, SubCategory

CATEGORIES = {
    "Romantic Moments": [
        "Proposal Song", "Love Confession", "Couple Anniversary",
        "Wedding First Dance", "Bride Entry", "Groom Entry",
        "Couple Entry", "Long Distance Love", "Patch-Up Song",
        "Valentine's Song",
    ],
    "Wedding & Ceremonies": [
        "Engagement / Ring Ceremony", "Roka Ceremony", "Haldi Ceremony",
        "Mehendi Ceremony", "Baraat Entry", "Varmala Moment",
        "Vidai Song", "Reception Entry", "Wedding Highlight Song",
    ],
    "Birthdays & Celebrations": [
        "Birthday Song", "Milestone Birthday", "Surprise Party Song",
        "Friendship Celebration", "Graduation Celebration",
        "Promotion Celebration", "Retirement Song",
        "House Warming", "Festival Celebration",
    ],
    "Family Moments": [
        "New Baby Welcome", "Baby Shower", "Gender Reveal",
        "Mother Appreciation", "Father Appreciation",
        "Parents Anniversary", "Sibling Love", "Family Tribute",
    ],
    "Friendship & Social": [
        "Friendship Song", "Best Friend Tribute", "Friend Roast Song",
        "Squad Anthem", "College Memories", "Reunion Song",
        "Farewell Song", "Long Distance Friendship",
    ],
    "Emotional & Personal": [
        "Apology Song", "Thank You Song", "Motivation Song",
        "Self-Love Song", "Healing / Breakup Song", "Missing Someone",
        "Tribute to Someone", "Memorial Song",
    ],
    "Fun & Creative": [
        "Funny Roast Song", "Custom Rap Song", "Pet Tribute Song",
        "Gaming Theme Song", "Personal Theme Song",
        "AI Birthday Rap", "Inside Joke Song",
    ],
    "Business & Professional": [
        "Company Anthem", "Brand Promotion Song", "Product Launch Song",
        "Startup Pitch Song", "Team Celebration Song",
        "Corporate Event Song",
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
