import hashlib, json
from fastapi import Request
from fastapi.responses import Response

def make_etag(payload) -> str:
    """
    Generate a stable ETag for a JSON-serializable payload.

    Uses json.dumps with default=str so datetime/date objects and other
    non-JSON-native types are converted to strings instead of raising
    TypeError ("Object of type datetime is not JSON serializable").
    """
    body = json.dumps(
        payload,
        sort_keys=True,
        separators=(",", ":"),
        default=str,  # Ensure datetime/date and similar types are serializable
    ).encode("utf-8")
    return '"' + hashlib.sha256(body).hexdigest() + '"'

def maybe_not_modified(request: Request, etag: str) -> bool:
    inm = request.headers.get("if-none-match")
    return inm == etag