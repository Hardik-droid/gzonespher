# server/app/admin/routes/gameposts.py
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional

from app.admin.deps import get_db, get_current_admin
from app.modules.gameposts.schemas import GamePostIn, GamePostOut
from app.modules.gameposts import repository as repo
from app.modules.gameposts import service as svc
from app.modules.gameposts.helpers import gamepost_to_out

router = APIRouter()


@router.get("")
def list_all(
    status: str | None = Query(None, pattern="^(all|draft|scheduled|published)$"),
    limit: int = Query(12, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db),
    admin: dict = Depends(get_current_admin),
):
    """List all gameposts for admin."""
    if status == "all": status = None
    gameposts = repo.list_admin(db, status, limit, offset)
    total = repo.count_public(db, None, None) # Simple count for now

    items = [gamepost_to_out(db, gp) for gp in gameposts]
    return {"items": items, "meta": {"total": total, "limit": limit, "offset": offset}}


@router.get("/{post_id}", response_model=GamePostOut)
def get_gamepost(
    post_id: int,
    db: Session = Depends(get_db),
    admin: dict = Depends(get_current_admin),
):
    """Get a single gamepost by ID (Admin only)."""
    obj = repo.get_by_id(db, post_id)
    if not obj:
        raise HTTPException(404, "Gamepost not found")
    return gamepost_to_out(db, obj)


@router.post("", response_model=GamePostOut)
def create_gamepost(
    body: GamePostIn,
    db: Session = Depends(get_db),
    admin: dict = Depends(get_current_admin),
):
    """Create a new gamepost (Admin only)."""
    try:
        gamepost = svc.create_gamepost(db, body.model_dump())
        return gamepost_to_out(db, gamepost)
    except Exception as e:
        import logging
        logging.error(f"Create failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/{post_id}", response_model=GamePostOut)
def update_gamepost(
    post_id: int,
    body: GamePostIn,
    db: Session = Depends(get_db),
    admin: dict = Depends(get_current_admin),
):
    """Update an existing gamepost (Admin only)."""
    try:
        gamepost = svc.update_gamepost(db, post_id, body.model_dump())
        return gamepost_to_out(db, gamepost)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/{post_id}")
def delete_gamepost(
    post_id: int,
    db: Session = Depends(get_db),
    admin: dict = Depends(get_current_admin),
):
    """Delete a gamepost (Admin only)."""
    svc.delete_gamepost(db, post_id)
    return {"status": "ok"}
