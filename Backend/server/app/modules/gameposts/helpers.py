# server/app/modules/gameposts/helpers.py
from sqlalchemy.orm import Session
from .models import GamePost
from .schemas import GamePostOut, GamePostPublicCard


def gamepost_to_out(db: Session, gamepost: GamePost) -> GamePostOut:
    """Flatten normalized 1-to-many GamePost model to GamePostOut schema."""
    try:
        # Get data from lists (take first entry if available)
        hero = gamepost.hero[0] if gamepost.hero else None
        storyline = gamepost.storyline[0] if gamepost.storyline else None
        gameplay = gamepost.gameplay[0] if gamepost.gameplay else None
        qco = gamepost.quick_control_overview[0] if gamepost.quick_control_overview else None
        sys_req = gamepost.system_requirement[0] if gamepost.system_requirement else None
        info = gamepost.game_info[0] if gamepost.game_info else None
        
        # Mapping to flat structure
        data = {
            "game_post_id": gamepost.game_post_id,


            "slug": gamepost.slug,
            "status": gamepost.status,
            "publish_at": gamepost.publish_at,
            "created_at": gamepost.created_at,
            "updated_at": gamepost.updated_at,
            
            # Basic Info
            "title": hero.game_title if hero else "Untitled",
            "short_description": hero.game_desc_short if hero else None,
            "poster_url": hero.background_img if hero else None,
            
            "developer": info.developer if info else None,
            "publisher": info.publisher if info else None,
            "release_date": info.release_date if info else None,
            "genres": [g.strip() for g in info.genres.split(",")] if info and info.genres else [],
            "platforms": [p.strip() for p in info.platforms.split(",")] if info and info.platforms else [],
            
            # Story
            "storyline": storyline.paragraphs if storyline else None,
            
            # Gameplay - Mechanics might be stored in multiple places or as a list in one of the tables
            "mechanics": [m.mechanic_text for m in gamepost.mechanics], 
            
            # Controls
            "controls": {},
            
            # System Requirements
            "os_min": sys_req.os_min if sys_req else None,
            "os_rec": sys_req.os_rec if sys_req else None,
            "cpu_min": sys_req.processor_min if sys_req else None,
            "cpu_rec": sys_req.processor_rec if sys_req else None,
            "ram_min": sys_req.memory_min if sys_req else None,
            "ram_rec": sys_req.memory_rec if sys_req else None,
            "gpu_min": sys_req.graphics_min if sys_req else None,
            "gpu_rec": sys_req.graphics_rec if sys_req else None,
            "storage_min": sys_req.storage_min if sys_req else None,
            "storage_rec": sys_req.storage_rec if sys_req else None,
            "directx": sys_req.directx_min if sys_req else None,
            
            # Lists
            "modes": [{"mode": m.mode_title, "description": m.mode_titledesc} for m in gamepost.modes],
            "dlcs": [{"title": d.dlc_pt, "description": d.description, "image_url": d.image_url} for d in gamepost.dlcs],
            "awards": [{"title": a.aa_pt} for a in gamepost.awards_and_achievements],
            "achievements": [{"title": a.title, "description": a.description} for a in gamepost.achievements],
            "expert_reviews": [{"site": r.site, "quote": r.quote, "rating": r.rating, "max_rating": r.max_rating} for r in gamepost.expert_reviews],
            "user_reviews": [{"username": r.username, "comment": r.comment, "rating": r.rating} for r in gamepost.user_reviews],
            "similar_games": [],
            "images": [c.upload for c in gamepost.carousel if c.upload],
            "trailer_url": next((c.yt_url_official for c in gamepost.carousel if c.yt_url_official), None),
        }

        # Reconstruct Controls Dictionary
        controls_dict = {}
        for c in gamepost.controls:
            if c.category not in controls_dict:
                controls_dict[c.category] = []
            controls_dict[c.category].append(c.control_text)
        data["controls"] = controls_dict
        
        return GamePostOut(**data)
    except Exception as e:
        import logging
        logging.error(f"Error in gamepost_to_out: {e}")
        return GamePostOut(
            game_post_id=gamepost.game_post_id,
            title="Error converting post",
            slug=gamepost.slug or f"error-{gamepost.game_post_id}",
            created_at=gamepost.created_at,
            updated_at=gamepost.updated_at
        )


def gamepost_to_public_card(gamepost: GamePost) -> GamePostPublicCard:
    """Convert a GamePost model to GamePostPublicCard schema."""
    hero = gamepost.hero[0] if gamepost.hero else None
    info = gamepost.game_info[0] if gamepost.game_info else None
    
    return GamePostPublicCard(
        game_post_id=gamepost.game_post_id,
        slug=gamepost.slug,
        title=hero.game_title if hero else "Untitled",
        poster_url=hero.background_img if hero else None,
        developer=info.developer if info else None,
        release_date=info.release_date if info else None,
        genres=[g.strip() for g in info.genres.split(",")] if info and info.genres else [],
        short_description=hero.game_desc_short if hero else None
    )
