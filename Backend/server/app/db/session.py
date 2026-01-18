# Legacy import - redirects to new database module
from app.database.connection import engine, SessionLocal, get_db as get_session

__all__ = ["engine", "SessionLocal", "get_session"]
