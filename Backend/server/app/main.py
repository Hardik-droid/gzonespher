"""Main FastAPI application."""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.exceptions import RequestValidationError
from sqlalchemy.exc import IntegrityError

from app.core.config import settings
from app.common.errors import integrity_error_handler, validation_error_handler
from app.api.v1.routes.gameposts import router as gameposts_router
from app.admin.routes.gameposts import router as admin_gameposts_router
from app.admin.routes.auth import router as admin_auth_router

app = FastAPI(
    title="GamePost API",
    version="1.0.0",
    description="Backend API for the GZoneSphere Gaming Platform",
    swagger_ui_init_oauth={
        "clientId": "your-client-id",
    },
)

# CORS
default_origins = ["http://localhost:5173", "http://127.0.0.1:5173"]
origins = settings.origins or default_origins

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
    allow_headers=["*"],
    expose_headers=["*"],
    max_age=3600,  # Cache preflight requests for 1 hour
)

# Exception handlers
app.add_exception_handler(IntegrityError, integrity_error_handler)
app.add_exception_handler(RequestValidationError, validation_error_handler)

# Public Routers
app.include_router(gameposts_router, prefix="/api/v1/gameposts", tags=["gameposts"])

# Admin Routers (require authentication)
app.include_router(
    admin_auth_router,
    prefix="/api/admin/auth",
    tags=["admin-auth"],
)
app.include_router(
    admin_gameposts_router,
    prefix="/api/admin/gameposts",
    tags=["admin-gameposts"],
)


# ───────────────────────────────────────────────
# Root Route
# ───────────────────────────────────────────────
@app.get("/", tags=["root"])
async def root():
    return {"message": "GamePost API", "version": "1.0.0", "docs": "/docs"}
