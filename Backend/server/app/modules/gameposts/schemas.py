# server/app/modules/gameposts/schemas.py
from pydantic import BaseModel, Field, constr
from typing import List, Optional, Dict, Any
from datetime import datetime, date


# ---------- Nested schemas for complex fields ----------

class ModeSchema(BaseModel):
    mode: str
    description: str


class ControlCategorySchema(BaseModel):
    category: str
    items: List[str] = Field(default_factory=list)


class ExpertReviewSchema(BaseModel):
    site: str
    quote: Optional[str] = None
    rating: Optional[float] = None
    max_rating: Optional[float] = None


class UserReviewSchema(BaseModel):
    username: str
    comment: Optional[str] = None
    rating: Optional[int] = Field(None, ge=1, le=5)


class DLCSchema(BaseModel):
    title: str
    description: Optional[str] = None
    image_url: Optional[str] = None


class AwardSchema(BaseModel):
    year: Optional[int] = None
    title: str
    organization: Optional[str] = None


class AchievementSchema(BaseModel):
    title: str
    description: Optional[str] = None


# ---------- Input schema from Admin editor ----------

class GamePostIn(BaseModel):
    # Basic Info
    title: constr(min_length=1, max_length=200)
    slug: Optional[str] = Field(None, max_length=200)
    poster_url: Optional[str] = Field(None, max_length=512)
    trailer_url: Optional[str] = Field(None, max_length=512)
    developer: Optional[str] = Field(None, max_length=200)
    publisher: Optional[str] = Field(None, max_length=200)
    release_date: Optional[date | str] = None
    platforms: List[str] = Field(default_factory=list)
    genres: List[str] = Field(default_factory=list)
    short_description: Optional[str] = Field(None, max_length=500)

    # Media & Story
    images: List[str] = Field(default_factory=list)
    storyline: Optional[str] = None

    # Gameplay
    mechanics: List[str] = Field(default_factory=list)
    modes: Optional[List[ModeSchema | Dict[str, Any]]] = Field(default_factory=list)
    controls: Optional[Dict[str, List[str]]] = Field(default_factory=dict)

    # System Requirements
    os_min: Optional[str] = Field(None, max_length=200)
    os_rec: Optional[str] = Field(None, max_length=200)
    processor_min: Optional[str] = Field(None, max_length=200)
    processor_rec: Optional[str] = Field(None, max_length=200)
    memory_min: Optional[str] = Field(None, max_length=50)
    memory_rec: Optional[str] = Field(None, max_length=50)
    graphics_min: Optional[str] = Field(None, max_length=200)
    gpu_min: Optional[str] = Field(None, max_length=200) # Added as it was missing or renamed
    gpu_rec: Optional[str] = Field(None, max_length=200) # Added as it was missing or renamed
    storage_min: Optional[str] = Field(None, max_length=50)
    storage_rec: Optional[str] = Field(None, max_length=50)
    directx: Optional[str] = Field(None, max_length=50)

    # Reviews
    expert_reviews: Optional[List[ExpertReviewSchema | Dict[str, Any]]] = Field(
        default_factory=list
    )
    user_reviews: Optional[List[UserReviewSchema | Dict[str, Any]]] = Field(
        default_factory=list
    )
    aggregate_rating: Optional[float] = Field(None, ge=0, le=10)

    # Extras
    dlcs: Optional[List[DLCSchema | Dict[str, Any]]] = Field(default_factory=list)
    awards: Optional[List[AwardSchema | Dict[str, Any]]] = Field(default_factory=list)
    achievements: Optional[List[AchievementSchema | Dict[str, Any]]] = Field(
        default_factory=list
    )
    similar_games: List[str] = Field(default_factory=list)

    # Status
    status: str = Field("draft", pattern="^(draft|scheduled|published)$")
    publish_at: Optional[datetime] = None


# ---------- Output schemas ----------

class GamePostOut(GamePostIn):
    id: int = Field(..., alias="game_post_id")
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
        populate_by_name = True


class GamePostPublicCard(BaseModel):
    """Lightweight schema for public listing."""
    id: int = Field(..., alias="game_post_id")
    slug: str
    title: str
    poster_url: Optional[str] = None
    developer: Optional[str] = None
    release_date: Optional[date] = None
    genres: List[str] = Field(default_factory=list)
    aggregate_rating: Optional[float] = None
    short_description: Optional[str] = None

    class Config:
        from_attributes = True
        populate_by_name = True
