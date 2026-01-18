# server/app/modules/gameposts/repository.py
from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import func
from .models import (
    GamePost, Hero, Storyline, Gameplay, QuickControlOverview,
    SystemRequirement, GetGame, GameInfo, Carousel, Mode,
    DLC, AwardAchievement, CommunityPlatform, Mechanic, Control,
    ExpertReview, UserReview, Achievement
)


def create(db: Session, data: dict) -> GamePost:
    """Create a new GamePost with its normalized 1-to-many relations."""
    try:
        # Extract related data lists
        hero_list = data.pop("hero", [])
        storyline_list = data.pop("storyline", [])
        gameplay_list = data.pop("gameplay", [])
        qco_list = data.pop("quick_control_overview", [])
        sys_req_list = data.pop("system_requirement", [])
        game_info_list = data.pop("game_info", [])
        get_game_list = data.pop("get_game", [])
        carousel_list = data.pop("carousel", [])
        modes_list = data.pop("modes", [])
        dlcs_list = data.pop("dlcs", [])
        aa_list = data.pop("awards_and_achievements", [])
        community_list = data.pop("join_our_community", [])
        mechanics_list = data.pop("mechanics", [])
        controls_list = data.pop("controls", [])
        expert_reviews_list = data.pop("expert_reviews", [])
        user_reviews_list = data.pop("user_reviews", [])
        achievements_list = data.pop("achievements", [])

        # Create main gamepost
        obj = GamePost(**data)
        db.add(obj)
        db.flush()  # Get game_post_id

        # Helper to ensure data is in list format
        def to_list(val):
            if isinstance(val, list): return val
            if isinstance(val, dict) and val: return [val]
            return []

        # Add all 1:N relations
        for item in to_list(hero_list): db.add(Hero(game_post_id=obj.game_post_id, **item))
        for item in to_list(storyline_list): db.add(Storyline(game_post_id=obj.game_post_id, **item))
        for item in to_list(gameplay_list): db.add(Gameplay(game_post_id=obj.game_post_id, **item))
        for item in to_list(qco_list): db.add(QuickControlOverview(game_post_id=obj.game_post_id, **item))
        for item in to_list(sys_req_list): db.add(SystemRequirement(game_post_id=obj.game_post_id, **item))
        for item in to_list(game_info_list): db.add(GameInfo(game_post_id=obj.game_post_id, **item))
        for item in to_list(get_game_list): db.add(GetGame(game_post_id=obj.game_post_id, **item))
        for item in to_list(carousel_list): db.add(Carousel(game_post_id=obj.game_post_id, **item))
        for item in to_list(modes_list): db.add(Mode(game_post_id=obj.game_post_id, **item))
        for item in to_list(dlcs_list): db.add(DLC(game_post_id=obj.game_post_id, **item))
        for item in to_list(aa_list): db.add(AwardAchievement(game_post_id=obj.game_post_id, **item))
        for item in to_list(community_list): db.add(CommunityPlatform(game_post_id=obj.game_post_id, **item))
        for item in to_list(mechanics_list): db.add(Mechanic(game_post_id=obj.game_post_id, **item))
        for item in to_list(controls_list): db.add(Control(game_post_id=obj.game_post_id, **item))
        for item in to_list(expert_reviews_list): db.add(ExpertReview(game_post_id=obj.game_post_id, **item))
        for item in to_list(user_reviews_list): db.add(UserReview(game_post_id=obj.game_post_id, **item))
        for item in to_list(achievements_list): db.add(Achievement(game_post_id=obj.game_post_id, **item))

        db.commit()
        db.refresh(obj)
        return obj
    except Exception as e:
        db.rollback()
        raise e


def get_by_id(db: Session, post_id: int) -> Optional[GamePost]:
    """Get a gamepost by ID."""
    try:
        return db.query(GamePost).filter(GamePost.game_post_id == post_id).first()
    except Exception:
        return None


def get_by_slug(db: Session, slug: str) -> Optional[GamePost]:
    """Get a gamepost by slug."""
    if not slug:
        return None
    try:
        normalized_slug = slug.strip().lower()
        return db.query(GamePost).filter(GamePost.slug == normalized_slug).first()
    except Exception:
        return None


def update(db: Session, obj: GamePost, data: dict) -> GamePost:
    """Update an existing GamePost and replace its 1:N relations."""
    try:
        # Extract related data
        hero_list = data.pop("hero", None)
        storyline_list = data.pop("storyline", None)
        gameplay_list = data.pop("gameplay", None)
        qco_list = data.pop("quick_control_overview", None)
        sys_req_list = data.pop("system_requirement", None)
        game_info_list = data.pop("game_info", None)
        get_game_list = data.pop("get_game", None)
        carousel_list = data.pop("carousel", None)
        modes_list = data.pop("modes", None)
        dlcs_list = data.pop("dlcs", None)
        aa_list = data.pop("awards_and_achievements", None)
        community_list = data.pop("join_our_community", None)
        mechanics_list = data.pop("mechanics", None)
        controls_list = data.pop("controls", None)
        expert_reviews_list = data.pop("expert_reviews", None)
        user_reviews_list = data.pop("user_reviews", None)
        achievements_list = data.pop("achievements", None)

        # Update main object metadata
        for k, v in data.items():
            if hasattr(obj, k):
                setattr(obj, k, v)

        # Helper to replace relations
        def replace_relation(model_class, data_list):
            if data_list is not None:
                db.query(model_class).filter(model_class.game_post_id == obj.game_post_id).delete()
                items = data_list if isinstance(data_list, list) else ([data_list] if data_list else [])
                for item in items:
                    db.add(model_class(game_post_id=obj.game_post_id, **item))

        # Perform replacements
        replace_relation(Hero, hero_list)
        replace_relation(Storyline, storyline_list)
        replace_relation(Gameplay, gameplay_list)
        replace_relation(QuickControlOverview, qco_list)
        replace_relation(SystemRequirement, sys_req_list)
        replace_relation(GameInfo, game_info_list)
        replace_relation(GetGame, get_game_list)
        replace_relation(Carousel, carousel_list)
        replace_relation(Mode, modes_list)
        replace_relation(DLC, dlcs_list)
        replace_relation(AwardAchievement, aa_list)
        replace_relation(CommunityPlatform, community_list)
        replace_relation(Mechanic, mechanics_list)
        replace_relation(Control, controls_list)
        replace_relation(ExpertReview, expert_reviews_list)
        replace_relation(UserReview, user_reviews_list)
        replace_relation(Achievement, achievements_list)

        db.commit()
        db.refresh(obj)
        return obj
    except Exception as e:
        db.rollback()
        raise e


def delete(db: Session, obj: GamePost) -> None:
    """Delete a GamePost and its cascade relations."""
    try:
        db.delete(obj)
        db.commit()
    except Exception as e:
        db.rollback()
        raise e


def list_public(
    db: Session,
    q: Optional[str],
    tag: Optional[str],
    limit: int,
    offset: int,
) -> List[GamePost]:
    """List published gameposts."""
    qry = db.query(GamePost).filter(GamePost.status == "published")
    
    if q:
        qry = qry.join(Hero).filter(Hero.game_title.ilike(f"%{q}%"))
    
    if tag:
        qry = qry.join(GameInfo).filter(GameInfo.genres.ilike(f"%{tag}%"))
    
    return qry.order_by(GamePost.created_at.desc()).limit(limit).offset(offset).all()


def list_admin(
    db: Session,
    status: Optional[str],
    limit: int,
    offset: int,
) -> List[GamePost]:
    """List all gameposts for admin."""
    qry = db.query(GamePost)
    if status:
        qry = qry.filter(GamePost.status == status)
    return qry.order_by(GamePost.created_at.desc()).limit(limit).offset(offset).all()


def count_public(db: Session, q: Optional[str], tag: Optional[str]) -> int:
    """Count published gameposts."""
    qry = db.query(func.count(GamePost.game_post_id)).filter(GamePost.status == "published")
    if q:
        qry = qry.join(Hero).filter(Hero.game_title.ilike(f"%{q}%"))
    if tag:
        qry = qry.join(GameInfo).filter(GameInfo.genres.ilike(f"%{tag}%"))
    return qry.scalar() or 0
