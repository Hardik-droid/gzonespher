"""Simple dependencies - no auth required for GamePost only backend."""
from sqlalchemy.orm import Session
from app.database.connection import get_db

__all__ = ["get_db"]
