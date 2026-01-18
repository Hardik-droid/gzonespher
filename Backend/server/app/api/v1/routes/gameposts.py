# server/app/api/v1/routes/gameposts.py
from fastapi import APIRouter, Depends, HTTPException, Query, Request, Response
from sqlalchemy.orm import Session
import json

from app.api.v1.deps import get_db
from app.modules.gameposts.schemas import GamePostOut
from app.modules.gameposts import repository as repo
from app.modules.gameposts.helpers import gamepost_to_out, gamepost_to_public_card
from app.common.http import make_etag, maybe_not_modified

router = APIRouter()


@router.get("/public")
def public_list(
    q: str | None = None,
    tag: str | None = None,
    limit: int = Query(12, ge=1, le=100),
    offset: int = Query(0, ge=0),
    request: Request = None,
    db: Session = Depends(get_db),
):
    """Public paginated list of published posts."""
    gameposts = repo.list_public(db, q, tag, limit, offset)
    total = repo.count_public(db, q, tag)
    items_public = [gamepost_to_public_card(gp) for gp in gameposts]

    payload = {
        "items": [item.model_dump(by_alias=True) for item in items_public],
        "meta": {"total": total, "limit": limit, "offset": offset}
    }
    
    etag = make_etag(payload)
    if maybe_not_modified(request, etag):
        return Response(status_code=304)

    response = Response(json.dumps(payload, default=str), media_type="application/json")
    response.headers["ETag"] = etag
    response.headers["Cache-Control"] = "max-age=30, public"
    return response


@router.get("/public/{slug}", response_model=GamePostOut)
def public_detail(slug: str, request: Request, db: Session = Depends(get_db)):
    """Public detail view (only published posts)."""
    normalized_slug = slug.strip().lower()
    
    obj = repo.get_by_slug(db, normalized_slug)
    
    if not obj:
        raise HTTPException(404, detail=f"Gamepost with slug '{slug}' not found")
    
    if obj.status != "published":
        raise HTTPException(404, detail=f"Gamepost '{slug}' is not published")

    gamepost_out = gamepost_to_out(db, obj)
    payload = gamepost_out.model_dump(by_alias=True)

    etag = make_etag(payload)
    if maybe_not_modified(request, etag):
        return Response(status_code=304)

    response = Response(json.dumps(payload, default=str), media_type="application/json")
    response.headers["ETag"] = etag
    response.headers["Cache-Control"] = "max-age=60, public"
    return response
