# server/alembic/env.py
from logging.config import fileConfig
from alembic import context
from sqlalchemy import engine_from_config, pool, create_engine

# --- our imports ---
import os
from pathlib import Path
from dotenv import load_dotenv

# Import metadata so Alembic can autogenerate correctly
from app.database.base import Base
from app.modules.gameposts.models import GamePost # ensure models are registered


# ──────────────────────────────────────────────────────────────────────────────
# Load .env from repo root (…/Backend/.env)
# env.py → …/server/alembic/env.py
# parents[0]=alembic, [1]=server, [2]=Backend
# ──────────────────────────────────────────────────────────────────────────────
BASE_DIR = Path(__file__).resolve().parents[2]
load_dotenv(BASE_DIR / ".env")

# Alembic Config object; access to alembic.ini values
config = context.config

# ──────────────────────────────────────────────────────────────────────────────
# Read DB URL from environment (preferred). If not set, fall back to alembic.ini
# IMPORTANT: When writing into Alembic's config, % must be escaped as %%
# ──────────────────────────────────────────────────────────────────────────────
ENV_DB_URL = os.getenv("DATABASE_URL")

def escape_for_configparser(url: str) -> str:
    """Escape % for configparser (used by Alembic when reading config)."""
    return url.replace("%", "%%")

def unescape_from_configparser(url: str) -> str:
    """Reverse the escaping if we read the URL back from config."""
    return url.replace("%%", "%")

if ENV_DB_URL:
    # Write an escaped version into Alembic's config so it won't crash
    config.set_main_option("sqlalchemy.url", escape_for_configparser(ENV_DB_URL))

# Logging
if config.config_file_name is not None:
    fileConfig(config.config_file_name)

# Target metadata for autogenerate
target_metadata = Base.metadata

# ──────────────────────────────────────────────────────────────────────────────
# Helpers to obtain the "raw" SQLAlchemy URL (without %%)
# ──────────────────────────────────────────────────────────────────────────────
def get_raw_db_url() -> str:
    if ENV_DB_URL:
        return ENV_DB_URL
    # read from alembic.ini (escaped), then unescape
    ini_url = config.get_main_option("sqlalchemy.url")
    if not ini_url:
        raise RuntimeError("DATABASE_URL is not set (env) and sqlalchemy.url not found (ini).")
    return unescape_from_configparser(ini_url)

# ──────────────────────────────────────────────────────────────────────────────
# Offline mode
# ──────────────────────────────────────────────────────────────────────────────
def run_migrations_offline():
    """Run migrations in 'offline' mode."""
    url = get_raw_db_url()
    context.configure(
        url=url,
        target_metadata=target_metadata,
        compare_type=True,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )
    with context.begin_transaction():
        context.run_migrations()

# ──────────────────────────────────────────────────────────────────────────────
# Online mode
# ──────────────────────────────────────────────────────────────────────────────
def run_migrations_online():
    """Run migrations in 'online' mode'."""
    url = get_raw_db_url()
    connectable = create_engine(url, poolclass=pool.NullPool)
    with connectable.connect() as connection:
        context.configure(connection=connection, target_metadata=target_metadata, compare_type=True)
        with context.begin_transaction():
            context.run_migrations()

# ──────────────────────────────────────────────────────────────────────────────
if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
