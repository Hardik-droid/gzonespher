"""Database connection configuration."""
import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from typing import Generator
from app.core.config import settings

# Get database URL from settings or environment
# Priority: 1. Environment variable, 2. Settings from .env, 3. Default
# Format: postgresql://username:password@host:port/database_name
# Default: postgresql://postgres:123@localhost:5432/gamepost12
DEFAULT_DB_URL = "postgresql://postgres:123@localhost:5432/gamepost12"

# Check sources in order
env_db_url = os.getenv("DATABASE_URL")
settings_db_url = getattr(settings, 'DATABASE_URL', None)

DATABASE_URL = env_db_url or settings_db_url or DEFAULT_DB_URL

# Debug: Print which source is being used (remove in production)
if not DATABASE_URL:
    print(f"⚠️  WARNING: DATABASE_URL is not set")
    print(f"   Environment variable: {env_db_url}")
    print(f"   Settings value: {settings_db_url}")
    print(f"   Using default: {DEFAULT_DB_URL}")

if not DATABASE_URL:
    raise ValueError(
        "DATABASE_URL not found. Please set it in .env file or environment variables."
    )

# Create engine with connection pooling
engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,  # Verify connections before using
    pool_size=10,
    max_overflow=20,
    pool_recycle=3600,  # Recycle connections after 1 hour
    echo=False,  # Set to True for SQL query logging
)

# Create session factory
SessionLocal = sessionmaker(
    bind=engine,
    autoflush=False,
    autocommit=False,
    expire_on_commit=False,
)


def get_db() -> Generator:
    """
    Database session dependency.
    Yields a database session and ensures it's closed after use.
    Automatically handles rollbacks on errors and commits on success.
    """
    db = SessionLocal()
    try:
        yield db
        # Commit if no exceptions occurred
        db.commit()
    except Exception:
        # Rollback on any exception to ensure clean transaction state
        # This prevents "transaction is aborted" errors
        db.rollback()
        raise
    finally:
        db.close()
