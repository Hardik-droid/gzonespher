"""User and user interaction schemas for new database structure."""
from pydantic import BaseModel, Field, EmailStr
from typing import Optional, List, Dict, Any
from datetime import datetime
from decimal import Decimal


# ---------- User Schemas ----------

class UserBase(BaseModel):
    email: EmailStr
    display_name: Optional[str] = Field(None, max_length=120)
    username: Optional[str] = Field(None, max_length=100)
    avatar_url: Optional[str] = Field(None, max_length=512)
    bio: Optional[str] = None
    preferences: Optional[Dict[str, Any]] = None


class UserCreate(UserBase):
    password: str = Field(..., min_length=8)
    role: str = Field("user", pattern="^(user|admin)$")


class UserUpdate(BaseModel):
    display_name: Optional[str] = Field(None, max_length=120)
    username: Optional[str] = Field(None, max_length=100)
    avatar_url: Optional[str] = Field(None, max_length=512)
    bio: Optional[str] = None
    preferences: Optional[Dict[str, Any]] = None


class UserOut(UserBase):
    user_id: int
    role: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# ---------- User Review Schemas ----------

class UserReviewIn(BaseModel):
    game_post_id: int
    comment: Optional[str] = None
    rating: int = Field(..., ge=1, le=5)


class UserReviewOut(BaseModel):
    id: int
    user_id: int
    game_post_id: int
    username: str
    comment: Optional[str] = None
    rating: int
    created_at: datetime
    updated_at: datetime
    # Optional user info
    user: Optional[UserOut] = None

    class Config:
        from_attributes = True


# ---------- User Rating Schemas ----------

class UserRatingIn(BaseModel):
    game_post_id: int
    rating: float = Field(..., ge=1.0, le=10.0)
    max_rating: float = Field(10.0, ge=1.0, le=10.0)


class UserRatingOut(BaseModel):
    id: int
    user_id: int
    game_post_id: int
    rating: float
    max_rating: float
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# ---------- User Game Interaction Schemas ----------

class UserGameInteractionIn(BaseModel):
    game_post_id: int
    interaction_type: str = Field(
        ...,
        pattern="^(view|click|favorite|share|download|play|watch_trailer|read_review|search|filter|compare)$"
    )
    metadata: Optional[Dict[str, Any]] = None  # duration, source, device, etc.


class UserGameInteractionOut(BaseModel):
    id: int
    user_id: int
    game_post_id: int
    interaction_type: str
    metadata: Optional[Dict[str, Any]] = None
    created_at: datetime

    class Config:
        from_attributes = True


# ---------- User Favorite Schemas ----------

class UserFavoriteIn(BaseModel):
    game_post_id: int
    favorite_type: str = Field(
        "favorite",
        pattern="^(favorite|wishlist|played|playing|completed)$"
    )


class UserFavoriteOut(BaseModel):
    id: int
    user_id: int
    game_post_id: int
    favorite_type: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# ---------- ML Training Data Schemas ----------

class UserGameStats(BaseModel):
    """Aggregated stats for ML training."""
    user_id: int
    game_post_id: int
    total_interactions: int
    view_count: int
    click_count: int
    favorite_count: int
    play_count: int
    watch_trailer_count: int
    total_time_spent: Optional[float] = None  # in seconds
    last_interaction_at: Optional[datetime] = None
    rating: Optional[float] = None
    has_review: bool
    favorite_type: Optional[str] = None


class MLTrainingData(BaseModel):
    """Complete user-game interaction data for ML training."""
    user_id: int
    game_post_id: int
    game_features: Dict[str, Any]  # Game attributes (genres, platforms, etc.)
    user_features: Dict[str, Any]  # User preferences, history, etc.
    interactions: List[UserGameInteractionOut]
    rating: Optional[UserRatingOut] = None
    review: Optional[UserReviewOut] = None
    favorite: Optional[UserFavoriteOut] = None
    stats: UserGameStats


class MLTrainingDataset(BaseModel):
    """Collection of training data for multiple users."""
    users: List[UserOut]
    interactions: List[UserGameInteractionOut]
    ratings: List[UserRatingOut]
    reviews: List[UserReviewOut]
    favorites: List[UserFavoriteOut]
    total_records: int
    date_range: Dict[str, datetime]  # start_date, end_date
