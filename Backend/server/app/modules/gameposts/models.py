# server/app/modules/gameposts/models.py
import sqlalchemy as sa
from sqlalchemy.orm import relationship
from app.database.base import Base


class GamePost(Base):
    """Main game post table in gamepost schema."""
    __tablename__ = "game_posts"
    __table_args__ = {"schema": "gamepost"}

    game_post_id = sa.Column(sa.Integer, primary_key=True, autoincrement=True)
    
    # Application metadata
    slug = sa.Column(sa.String(200), unique=True, index=True, nullable=True)
    status = sa.Column(sa.String(20), nullable=False, default="draft", index=True)
    publish_at = sa.Column(sa.DateTime(timezone=True), index=True)
    created_at = sa.Column(sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False)
    updated_at = sa.Column(sa.DateTime(timezone=True), server_default=sa.func.now(), onupdate=sa.func.now(), nullable=False)

    # Relationships to normalized tables (1-to-many)
    # Using uselist=True for true 1-to-many as requested
    hero = relationship("Hero", back_populates="game_post", cascade="all, delete-orphan")
    storyline = relationship("Storyline", back_populates="game_post", cascade="all, delete-orphan")
    gameplay = relationship("Gameplay", back_populates="game_post", cascade="all, delete-orphan")
    quick_control_overview = relationship("QuickControlOverview", back_populates="game_post", cascade="all, delete-orphan")
    system_requirement = relationship("SystemRequirement", back_populates="game_post", cascade="all, delete-orphan")
    get_game = relationship("GetGame", back_populates="game_post", cascade="all, delete-orphan")
    game_info = relationship("GameInfo", back_populates="game_post", cascade="all, delete-orphan")
    carousel = relationship("Carousel", back_populates="game_post", cascade="all, delete-orphan")
    modes = relationship("Mode", back_populates="game_post", cascade="all, delete-orphan")
    dlcs = relationship("DLC", back_populates="game_post", cascade="all, delete-orphan")
    awards_and_achievements = relationship("AwardAchievement", back_populates="game_post", cascade="all, delete-orphan")
    join_our_community = relationship("CommunityPlatform", back_populates="game_post", cascade="all, delete-orphan")
    mechanics = relationship("Mechanic", back_populates="game_post", cascade="all, delete-orphan")
    controls = relationship("Control", back_populates="game_post", cascade="all, delete-orphan")
    expert_reviews = relationship("ExpertReview", back_populates="game_post", cascade="all, delete-orphan")
    user_reviews = relationship("UserReview", back_populates="game_post", cascade="all, delete-orphan")
    achievements = relationship("Achievement", back_populates="game_post", cascade="all, delete-orphan")


class Hero(Base):
    __tablename__ = "hero"
    __table_args__ = {"schema": "gamepost"}

    hero_id = sa.Column(sa.Integer, primary_key=True, autoincrement=True)
    game_post_id = sa.Column(sa.Integer, sa.ForeignKey("gamepost.game_posts.game_post_id", ondelete="CASCADE"), nullable=False)
    game_title = sa.Column(sa.Text, nullable=False)
    game_desc_short = sa.Column(sa.Text)
    background_img = sa.Column(sa.Text)

    game_post = relationship("GamePost", back_populates="hero")


class Storyline(Base):
    __tablename__ = "storyline"
    __table_args__ = {"schema": "gamepost"}

    storyline_id = sa.Column(sa.Integer, primary_key=True, autoincrement=True)
    game_post_id = sa.Column(sa.Integer, sa.ForeignKey("gamepost.game_posts.game_post_id", ondelete="CASCADE"), nullable=False)
    paragraphs = sa.Column(sa.Text)

    game_post = relationship("GamePost", back_populates="storyline")


class Gameplay(Base):
    __tablename__ = "gameplay"
    __table_args__ = {"schema": "gamepost"}

    gameplay_id = sa.Column(sa.Integer, primary_key=True, autoincrement=True)
    game_post_id = sa.Column(sa.Integer, sa.ForeignKey("gamepost.game_posts.game_post_id", ondelete="CASCADE"), nullable=False)
    paragraph = sa.Column(sa.Text)
    gameplay_title = sa.Column(sa.Text)
    gameplay_title_desc = sa.Column(sa.Text)

    game_post = relationship("GamePost", back_populates="gameplay")


class QuickControlOverview(Base):
    __tablename__ = "quick_control_overview"
    __table_args__ = {"schema": "gamepost"}

    qco_id = sa.Column(sa.Integer, primary_key=True, autoincrement=True)
    game_post_id = sa.Column(sa.Integer, sa.ForeignKey("gamepost.game_posts.game_post_id", ondelete="CASCADE"), nullable=False)
    qco_title = sa.Column(sa.Text)
    qco_title_desc = sa.Column(sa.Text)

    game_post = relationship("GamePost", back_populates="quick_control_overview")


class SystemRequirement(Base):
    __tablename__ = "system_requirement"
    __table_args__ = {"schema": "gamepost"}

    sys_req_id = sa.Column(sa.Integer, primary_key=True, autoincrement=True)
    game_post_id = sa.Column(sa.Integer, sa.ForeignKey("gamepost.game_posts.game_post_id", ondelete="CASCADE"), nullable=False)
    os_min = sa.Column(sa.Text)
    os_rec = sa.Column(sa.Text)
    processor_min = sa.Column(sa.Text)
    processor_rec = sa.Column(sa.Text)
    memory_min = sa.Column(sa.Text)
    memory_rec = sa.Column(sa.Text)
    graphics_min = sa.Column(sa.Text)
    graphics_rec = sa.Column(sa.Text)
    storage_min = sa.Column(sa.Text)
    storage_rec = sa.Column(sa.Text)
    directx_min = sa.Column(sa.Text)
    directx_rec = sa.Column(sa.Text)

    game_post = relationship("GamePost", back_populates="system_requirement")


class GetGame(Base):
    __tablename__ = "get_game"
    __table_args__ = {"schema": "gamepost"}

    get_game_id = sa.Column(sa.Integer, primary_key=True, autoincrement=True)
    game_post_id = sa.Column(sa.Integer, sa.ForeignKey("gamepost.game_posts.game_post_id", ondelete="CASCADE"), nullable=False)
    affiliate_links = sa.Column(sa.Text)

    game_post = relationship("GamePost", back_populates="get_game")


class GameInfo(Base):
    __tablename__ = "game_info"
    __table_args__ = {"schema": "gamepost"}

    info_id = sa.Column(sa.Integer, primary_key=True, autoincrement=True)
    game_post_id = sa.Column(sa.Integer, sa.ForeignKey("gamepost.game_posts.game_post_id", ondelete="CASCADE"), nullable=False)
    developer = sa.Column(sa.Text)
    publisher = sa.Column(sa.Text)
    release_date = sa.Column(sa.Date)
    genres = sa.Column(sa.Text)
    platforms = sa.Column(sa.Text)
    profile_size_photo = sa.Column(sa.Text)

    game_post = relationship("GamePost", back_populates="game_info")


class Carousel(Base):
    __tablename__ = "carousel"
    __table_args__ = {"schema": "gamepost"}

    carousel_id = sa.Column(sa.Integer, primary_key=True, autoincrement=True)
    game_post_id = sa.Column(sa.Integer, sa.ForeignKey("gamepost.game_posts.game_post_id", ondelete="CASCADE"), nullable=False)
    yt_url_official = sa.Column(sa.Text)
    upload = sa.Column(sa.Text)

    game_post = relationship("GamePost", back_populates="carousel")


class Mode(Base):
    __tablename__ = "modes"
    __table_args__ = {"schema": "gamepost"}

    modes_id = sa.Column(sa.Integer, primary_key=True, autoincrement=True)
    game_post_id = sa.Column(sa.Integer, sa.ForeignKey("gamepost.game_posts.game_post_id", ondelete="CASCADE"), nullable=False)
    mode_title = sa.Column(sa.Text)
    mode_titledesc = sa.Column(sa.Text)

    game_post = relationship("GamePost", back_populates="modes")


class DLC(Base):
    __tablename__ = "dlcs"
    __table_args__ = {"schema": "gamepost"}

    dlc_id = sa.Column(sa.Integer, primary_key=True, autoincrement=True)
    game_post_id = sa.Column(sa.Integer, sa.ForeignKey("gamepost.game_posts.game_post_id", ondelete="CASCADE"), nullable=False)
    dlc_pt = sa.Column(sa.Text)
    description = sa.Column(sa.Text)
    image_url = sa.Column(sa.Text)

    game_post = relationship("GamePost", back_populates="dlcs")


class AwardAchievement(Base):
    __tablename__ = "awards_and_achievements"
    __table_args__ = {"schema": "gamepost"}

    aa_id = sa.Column(sa.Integer, primary_key=True, autoincrement=True)
    game_post_id = sa.Column(sa.Integer, sa.ForeignKey("gamepost.game_posts.game_post_id", ondelete="CASCADE"), nullable=False)
    aa_pt = sa.Column(sa.Text)

    game_post = relationship("GamePost", back_populates="awards_and_achievements")


class CommunityPlatform(Base):
    __tablename__ = "join_our_community"
    __table_args__ = {"schema": "gamepost"}

    community_id = sa.Column(sa.Integer, primary_key=True, autoincrement=True)
    game_post_id = sa.Column(sa.Integer, sa.ForeignKey("gamepost.game_posts.game_post_id", ondelete="CASCADE"), nullable=False)
    platform_name = sa.Column(sa.Text)
    platform_link = sa.Column(sa.Text)

    game_post = relationship("GamePost", back_populates="join_our_community")


class Mechanic(Base):
    __tablename__ = "mechanics"
    __table_args__ = {"schema": "gamepost"}

    mechanic_id = sa.Column(sa.Integer, primary_key=True, autoincrement=True)
    game_post_id = sa.Column(sa.Integer, sa.ForeignKey("gamepost.game_posts.game_post_id", ondelete="CASCADE"), nullable=False)
    mechanic_text = sa.Column(sa.Text)

    game_post = relationship("GamePost", back_populates="mechanics")


class Control(Base):
    __tablename__ = "controls"
    __table_args__ = {"schema": "gamepost"}

    control_id = sa.Column(sa.Integer, primary_key=True, autoincrement=True)
    game_post_id = sa.Column(sa.Integer, sa.ForeignKey("gamepost.game_posts.game_post_id", ondelete="CASCADE"), nullable=False)
    category = sa.Column(sa.Text)
    control_text = sa.Column(sa.Text)

    game_post = relationship("GamePost", back_populates="controls")


class ExpertReview(Base):
    __tablename__ = "expert_reviews"
    __table_args__ = {"schema": "gamepost"}

    review_id = sa.Column(sa.Integer, primary_key=True, autoincrement=True)
    game_post_id = sa.Column(sa.Integer, sa.ForeignKey("gamepost.game_posts.game_post_id", ondelete="CASCADE"), nullable=False)
    site = sa.Column(sa.Text)
    quote = sa.Column(sa.Text)
    rating = sa.Column(sa.Float)
    max_rating = sa.Column(sa.Float)

    game_post = relationship("GamePost", back_populates="expert_reviews")


class UserReview(Base):
    __tablename__ = "user_reviews"
    __table_args__ = {"schema": "gamepost"}

    review_id = sa.Column(sa.Integer, primary_key=True, autoincrement=True)
    game_post_id = sa.Column(sa.Integer, sa.ForeignKey("gamepost.game_posts.game_post_id", ondelete="CASCADE"), nullable=False)
    username = sa.Column(sa.Text)
    comment = sa.Column(sa.Text)
    rating = sa.Column(sa.Integer)

    game_post = relationship("GamePost", back_populates="user_reviews")


class Achievement(Base):
    __tablename__ = "achievements"
    __table_args__ = {"schema": "gamepost"}

    achievement_id = sa.Column(sa.Integer, primary_key=True, autoincrement=True)
    game_post_id = sa.Column(sa.Integer, sa.ForeignKey("gamepost.game_posts.game_post_id", ondelete="CASCADE"), nullable=False)
    title = sa.Column(sa.Text)
    description = sa.Column(sa.Text)

    game_post = relationship("GamePost", back_populates="achievements")
