"""Rate limiting - disabled for clean backend."""
# Rate limiting removed - backend is open for GamePost operations
def limit_admin_write(req, slug: str = ""):
    """No rate limiting - placeholder function."""
    pass
