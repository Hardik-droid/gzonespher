"""Admin authentication utilities."""
from typing import Optional
from fastapi import HTTPException, status
from app.core.security import verify_password, hash_password, make_access_token, decode_token


async def authenticate_admin(email: str, password: str) -> Optional[dict]:
    """
    Authenticate admin user.
    TODO: Replace with database lookup.
    For now, uses hardcoded credentials for development.
    """
    # Development credentials
    if email == "admin@example.com" and password == "password":
        return {
            "email": email,
            "role": "admin",
            "token": make_access_token(email, "admin"),
        }
    
    # TODO: In production, verify against database
    # user = db.query(User).filter(User.email == email).first()
    # if user and verify_password(password, user.password_hash) and user.role == "admin":
    #     return {"email": user.email, "role": user.role, "token": make_access_token(user.email, user.role)}
    
    return None


def verify_admin_token(token: str) -> dict:
    """Verify admin JWT token and return admin info."""
    try:
        payload = decode_token(token)
        if payload.get("role") != "admin":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not authorized. Admin role required.",
            )
        return payload
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
        )
