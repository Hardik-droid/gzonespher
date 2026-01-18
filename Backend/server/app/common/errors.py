"""Error handlers."""
from fastapi import Request
from fastapi.responses import JSONResponse
from starlette.status import HTTP_409_CONFLICT, HTTP_500_INTERNAL_SERVER_ERROR, HTTP_422_UNPROCESSABLE_ENTITY
from fastapi.exceptions import RequestValidationError

try:
    from sqlalchemy.exc import IntegrityError
    PG_UNIQUE_VIOLATION = "23505"
except Exception:
    IntegrityError = Exception
    PG_UNIQUE_VIOLATION = "23505"


def integrity_error_handler(request: Request, exc: IntegrityError):
    pgcode = getattr(getattr(exc, "orig", None), "pgcode", None)
    if pgcode == PG_UNIQUE_VIOLATION:
        return JSONResponse(
            status_code=HTTP_409_CONFLICT,
            content={"error": {"code": "conflict", "message": "Unique constraint failed"}},
        )
    return JSONResponse(
        status_code=HTTP_500_INTERNAL_SERVER_ERROR,
        content={"error": {"code": "server_error", "message": "Internal server error"}},
    )


def validation_error_handler(request: Request, exc: RequestValidationError):
    """Enhanced validation error handler with detailed error messages."""
    errors = exc.errors()
    formatted_errors = []
    
    for error in errors:
        field = " -> ".join(str(loc) for loc in error.get("loc", []))
        msg = error.get("msg", "Validation error")
        error_type = error.get("type", "")
        
        formatted_errors.append({
            "field": field,
            "message": msg,
            "type": error_type,
            "input": error.get("input")
        })
    
    return JSONResponse(
        status_code=HTTP_422_UNPROCESSABLE_ENTITY,
        content={
            "error": {
                "code": "validation_error",
                "message": "Invalid request data. Please check the following fields:",
                "details": formatted_errors
            }
        },
    )
