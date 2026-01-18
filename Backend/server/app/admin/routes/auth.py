"""Admin authentication routes."""
from fastapi import APIRouter, HTTPException, status, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.admin.deps import get_db, get_current_admin
from app.admin.auth import authenticate_admin

router = APIRouter()


class LoginRequest(BaseModel):
    email: str
    password: str


class LoginResponse(BaseModel):
    email: str
    role: str
    token: str


@router.post("/login", response_model=LoginResponse)
async def admin_login(
    credentials: LoginRequest,
    db: Session = Depends(get_db),
):
    """Admin login endpoint."""
    admin = await authenticate_admin(credentials.email, credentials.password)
    if not admin:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )
    return LoginResponse(**admin)


@router.get("/me")
async def get_current_admin_info(
    admin: dict = Depends(get_current_admin),
):
    """Get current admin information."""
    return admin
