"""Admin-specific dependencies including authentication."""
from typing import Optional
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session

from app.database.connection import get_db as get_session
from app.admin.auth import verify_admin_token

security = HTTPBearer(auto_error=False)  # auto_error=False for development


def get_db() -> Session:
    """Database session dependency."""
    yield from get_session()


async def get_current_admin(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security),
    db: Session = Depends(get_db),
) -> dict:
    """
    Verify admin authentication and return admin info.
    For development mode, allows access without token.
    In production, set auto_error=True in security and remove the fallback.
    """
    # Development mode: allow access without auth token
    # TODO: In production, remove this fallback and require valid token
    if not credentials:
        # For development/testing only - allows access without auth
        return {"email": "admin@example.com", "role": "admin"}
    
    try:
        token = credentials.credentials
        payload = verify_admin_token(token)
        return {"email": payload.get("sub"), "role": payload.get("role")}
    except HTTPException:
        raise
    except Exception:
        # Development mode fallback
        # TODO: In production, raise 401 here
        return {"email": "admin@example.com", "role": "admin"}
