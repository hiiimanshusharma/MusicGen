import uuid
from datetime import datetime

from sqlalchemy import Column, String, Integer, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.database import Base


class Category(Base):
    __tablename__ = "categories"

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String, nullable=False, unique=True)
    illustration_url = Column(String, nullable=True)
    sample_song_url = Column(String, nullable=True)
    display_order = Column(Integer, default=0, nullable=False)

    # Relationships
    subcategories = relationship(
        "SubCategory",
        back_populates="category",
        lazy="selectin",
        order_by="SubCategory.display_order",
    )

    def __repr__(self):
        return f"<Category {self.name}>"


class SubCategory(Base):
    __tablename__ = "subcategories"

    id = Column(Integer, primary_key=True, autoincrement=True)
    category_id = Column(Integer, ForeignKey("categories.id"), nullable=False)
    name = Column(String, nullable=False)
    display_order = Column(Integer, default=0, nullable=False)

    # Relationships
    category = relationship("Category", back_populates="subcategories")

    def __repr__(self):
        return f"<SubCategory {self.name}>"
