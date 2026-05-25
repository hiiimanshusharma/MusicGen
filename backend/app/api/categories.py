from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.category import Category

router = APIRouter(prefix="/api", tags=["Categories"])


@router.get("/categories")
async def get_categories(db: Session = Depends(get_db)):
    """Return all category buckets with sub-categories (FR-004).

    Response includes illustration, sample song URL, and all sub-categories
    for the Netflix-style grid display.
    """
    categories = (
        db.query(Category)
        .order_by(Category.display_order)
        .all()
    )

    return {
        "categories": [
            {
                "id": cat.id,
                "name": cat.name,
                "illustration_url": cat.illustration_url,
                "sample_song_url": cat.sample_song_url,
                "subcategories": [
                    {"id": sub.id, "name": sub.name}
                    for sub in cat.subcategories
                ],
            }
            for cat in categories
        ]
    }
