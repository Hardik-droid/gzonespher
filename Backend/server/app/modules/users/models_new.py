"""User models - ML training tables will be added later."""
import sqlalchemy as sa
from sqlalchemy.orm import relationship
from app.database.base import Base


class User(Base):
    """User model for authentication."""
    __tablename__ = "users"

    user_id = sa.Column(sa.Integer, primary_key=True, autoincrement=True)

    # Authentication
    email = sa.Column(sa.String(320), nullable=False, unique=True, index=True)
    password_hash = sa.Column(sa.String, nullable=False)
    display_name = sa.Column(sa.String(120), nullable=True)
    username = sa.Column(sa.String(100), nullable=True, unique=True, index=True)
    role = sa.Column(sa.String(10), nullable=False, default="user")  # user|admin

    # User profile
    avatar_url = sa.Column(sa.String(512), nullable=True)
    bio = sa.Column(sa.Text, nullable=True)
    preferences = sa.Column(sa.JSON, nullable=True)  # User preferences as JSON

    # Timestamps
    created_at = sa.Column(
        sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False
    )
    updated_at = sa.Column(
        sa.DateTime(timezone=True),
        server_default=sa.func.now(),
        onupdate=sa.func.now(),
        nullable=False,
    )

    # Note: ML training relationships (user_ratings, user_game_interactions, user_favorites)
    # will be added later when ML training is implemented
