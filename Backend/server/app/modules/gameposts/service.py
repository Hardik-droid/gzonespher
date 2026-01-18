# server/app/modules/gameposts/service.py
from datetime import datetime, date as date_type
from typing import Optional, List, Dict, Any
from sqlalchemy.orm import Session
from fastapi import HTTPException
from . import repository as repo
from .models import GamePost


def _parse_publish_at(publish_at: Optional[str]) -> Optional[datetime]:
    if not publish_at:
        return None
    try:
        if isinstance(publish_at, datetime):
            return publish_at
        return datetime.fromisoformat(str(publish_at).replace("Z", "+00:00"))
    except Exception:
        raise HTTPException(422, "Invalid publish_at timestamp")


def _parse_release_date(release_date: Optional[str | date_type]) -> Optional[date_type]:
    if not release_date:
        return None
    if isinstance(release_date, date_type):
        return release_date
    try:
        if isinstance(release_date, str):
            return date_type.fromisoformat(release_date.split("T")[0])
        return None
    except Exception:
        return None


def _generate_slug(title: str, db: Session = None, exclude_id: Optional[int] = None) -> str:
    import re
    from . import repository as repo
    
    base_slug = title.lower().strip()
    base_slug = re.sub(r'[^\w\s-]', '', base_slug)
    base_slug = re.sub(r'[-\s]+', '-', base_slug)
    base_slug = base_slug[:200] or "untitled"
    
    if not db:
        return base_slug
    
    candidate = base_slug
    counter = 2
    while True:
        existing = repo.get_by_slug(db, candidate)
        if not existing or (exclude_id and existing.game_post_id == exclude_id):
            return candidate
        candidate = f"{base_slug}-{counter}"
        counter += 1
        if counter > 1000:
            import uuid
            return f"{base_slug}-{str(uuid.uuid4())[:8]}"


def _normalize_payload(payload: dict) -> dict:
    """Map flat payload to normalized structure."""
    normalized = {
        "hero": {},
        "storyline": {},
        "gameplay": {},
        "quick_control_overview": {},
        "system_requirement": {},
        "game_info": {},
        "get_game": [],
        "carousel": [],
        "modes": [],
        "dlcs": [],
        "awards_and_achievements": [],
        "join_our_community": [],
        "mechanics": [],
        "controls": [],
        "expert_reviews": [],
        "user_reviews": [],
        "achievements": []
    }
    
    # Metadata for main GamePost table
    if "status" in payload: normalized["status"] = payload["status"]
    if "publish_at" in payload: normalized["publish_at"] = _parse_publish_at(payload["publish_at"])
    if "slug" in payload: normalized["slug"] = payload["slug"]

    # Mapping
    title = payload.get("title") or payload.get("game_title")
    if title:
        normalized["hero"]["game_title"] = title
    
    normalized["hero"]["game_desc_short"] = payload.get("short_description") or payload.get("excerpt")
    normalized["hero"]["background_img"] = payload.get("poster_url") or payload.get("cover_image_url")
    
    normalized["storyline"]["paragraphs"] = payload.get("storyline") or payload.get("content")
    
    normalized["gameplay"]["paragraph"] = payload.get("gameplay_paragraph")
    normalized["gameplay"]["gameplay_title"] = payload.get("gameplay_title")
    normalized["gameplay"]["gameplay_title_desc"] = payload.get("gameplay_title_desc")
    
    normalized["quick_control_overview"]["qco_title"] = payload.get("qco_title")
    normalized["quick_control_overview"]["qco_title_desc"] = payload.get("qco_title_desc")
    
    # System Requirements
    sys_req_fields = [
        "os_min", "os_rec", "processor_min", "processor_rec",
        "memory_min", "memory_rec", "graphics_min", "graphics_rec",
        "storage_min", "storage_rec", "directx_min", "directx_rec"
    ]
    for f in sys_req_fields:
        normalized["system_requirement"][f] = payload.get(f)
        
    # Game Info
    normalized["game_info"]["developer"] = payload.get("developer")
    normalized["game_info"]["publisher"] = payload.get("publisher")
    normalized["game_info"]["release_date"] = _parse_release_date(payload.get("release_date"))
    
    genres = payload.get("genres")
    if isinstance(genres, list): normalized["game_info"]["genres"] = ", ".join(genres)
    else: normalized["game_info"]["genres"] = genres
    
    platforms = payload.get("platforms")
    if isinstance(platforms, list): normalized["game_info"]["platforms"] = ", ".join(platforms)
    else: normalized["game_info"]["platforms"] = platforms
    
    normalized["game_info"]["profile_size_photo"] = payload.get("profile_size_photo")
    
    # Lists handling
    if "get_game" in payload and isinstance(payload["get_game"], list):
        for link in payload["get_game"]:
            normalized["get_game"].append({"affiliate_links": str(link)})
            
    if "carousel" in payload and isinstance(payload["carousel"], list):
        for item in payload["carousel"]:
            if isinstance(item, dict): normalized["carousel"].append(item)
            else: normalized["carousel"].append({"upload": str(item)})
            
    if "modes" in payload and isinstance(payload["modes"], list):
        for mode in payload["modes"]:
            if isinstance(mode, dict):
                normalized["modes"].append({
                    "mode_title": mode.get("mode") or mode.get("title") or mode.get("mode_title"),
                    "mode_titledesc": mode.get("description") or mode.get("mode_titledesc")
                })

    if "dlcs" in payload and isinstance(payload["dlcs"], list):
        for dlc in payload["dlcs"]:
            if isinstance(dlc, dict): 
                normalized["dlcs"].append({
                    "dlc_pt": dlc.get("title") or dlc.get("dlc_pt"),
                    "description": dlc.get("description"),
                    "image_url": dlc.get("image_url")
                })
            else: normalized["dlcs"].append({"dlc_pt": str(dlc)})

    if "awards" in payload and isinstance(payload["awards"], list):
        for award in payload["awards"]:
            if isinstance(award, dict): normalized["awards_and_achievements"].append({"aa_pt": award.get("title") or award.get("aa_pt")})
            else: normalized["awards_and_achievements"].append({"aa_pt": str(award)})

    if "community" in payload and isinstance(payload["community"], list):
        for c in payload["community"]:
            if isinstance(c, dict): normalized["join_our_community"].append(c)

    # Mechanics
    if "mechanics" in payload and isinstance(payload["mechanics"], list):
        for m in payload["mechanics"]:
            normalized["mechanics"].append({"mechanic_text": str(m)})

    # Controls
    if "controls" in payload and isinstance(payload["controls"], dict):
        for category, items in payload["controls"].items():
            if isinstance(items, list):
                for item in items:
                    normalized["controls"].append({
                        "category": category,
                        "control_text": str(item)
                    })

    # Expert Reviews
    if "expert_reviews" in payload and isinstance(payload["expert_reviews"], list):
        for r in payload["expert_reviews"]:
            if isinstance(r, dict):
                normalized["expert_reviews"].append({
                    "site": r.get("site"),
                    "quote": r.get("quote"),
                    "rating": r.get("rating"),
                    "max_rating": r.get("max_rating")
                })

    # User Reviews
    if "user_reviews" in payload and isinstance(payload["user_reviews"], list):
        for r in payload["user_reviews"]:
            if isinstance(r, dict):
                normalized["user_reviews"].append({
                    "username": r.get("username"),
                    "comment": r.get("comment"),
                    "rating": r.get("rating")
                })
    
    # Achievements (distinct from awards)
    if "achievements" in payload and isinstance(payload["achievements"], list):
        for a in payload["achievements"]:
            if isinstance(a, dict):
                normalized["achievements"].append({
                    "title": a.get("title"),
                    "description": a.get("description")
                })

    return normalized


def create_gamepost(db: Session, payload: dict) -> GamePost:
    """Create a new gamepost."""
    normalized = _normalize_payload(payload)
    
    # Generate slug if not provided
    title = normalized["hero"].get("game_title") or "Untitled"
    if not normalized.get("slug"):
        normalized["slug"] = _generate_slug(title, db)
        
    return repo.create(db, normalized)


def get_gamepost(db: Session, post_id: int) -> GamePost:
    """Get a gamepost by ID."""
    obj = repo.get_by_id(db, post_id)
    if not obj:
        raise HTTPException(404, "GamePost not found")
    return obj


def get_gamepost_by_slug(db: Session, slug: str) -> GamePost:
    """Get a gamepost by slug."""
    obj = repo.get_by_slug(db, slug)
    if not obj:
        raise HTTPException(404, "GamePost not found")
    return obj


def update_gamepost(db: Session, post_id: int, payload: dict) -> GamePost:
    """Update a gamepost."""
    obj = get_gamepost(db, post_id)
    normalized = _normalize_payload(payload)
    
    # Handle slug update if title changed
    if "hero" in normalized and "game_title" in normalized["hero"]:
        new_title = normalized["hero"]["game_title"]
        # Only re-generate slug if it wasn't explicitly provided in payload
        if not payload.get("slug"):
            normalized["slug"] = _generate_slug(new_title, db, exclude_id=post_id)
            
    return repo.update(db, obj, normalized)


def delete_gamepost(db: Session, post_id: int) -> None:
    """Delete a gamepost."""
    obj = get_gamepost(db, post_id)
    repo.delete(db, obj)


def list_gameposts_public(
    db: Session,
    q: Optional[str] = None,
    tag: Optional[str] = None,
    page: int = 1,
    limit: int = 12
) -> Dict[str, Any]:
    """List gameposts for public gallery."""
    offset = (page - 1) * limit
    items = repo.list_public(db, q, tag, limit, offset)
    total = repo.count_public(db, q, tag)
    
    return {
        "items": items,
        "total": total,
        "page": page,
        "limit": limit,
        "pages": (total + limit - 1) // limit
    }
