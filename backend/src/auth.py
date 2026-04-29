import jwt
import os
from datetime import datetime, timedelta, timezone
from flask import request, jsonify, g
from functools import wraps
from .database import connect_db

JWT_SECRET = os.environ.get("JWT_SECRET", "dev-change-me")
JWT_ALG = os.environ.get("JWT_ALG", "HS256")
TOKEN_TTL_SECONDS = 60 * 60 * 12

def create_token(user_id: int, role: str) -> str:
    issued_at = datetime.now(timezone.utc)
    expires_at_dt = issued_at + timedelta(seconds=TOKEN_TTL_SECONDS)
    
    token = jwt.encode(
        {
            "sub": str(user_id),
            "role": role,
            "iat": int(issued_at.timestamp()),
            "exp": int(expires_at_dt.timestamp()),
        },
        JWT_SECRET,
        algorithm=JWT_ALG,
    )
    if isinstance(token, bytes):
        token = token.decode('utf-8')
    return token
def parse_auth_header() -> str | None:
    header = request.headers.get("Authorization", "")
    if header.startswith("Bearer "):
        return header[7:].strip()
    return None

def current_user():
    token = parse_auth_header()
    if not token:
        return None
        
    try:
        claims = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALG])
        user_id = claims.get("sub")
        if not user_id: return None
        
        with connect_db() as conn:
            user = conn.execute("SELECT id, name, email, role FROM users WHERE id = ?", (user_id,)).fetchone()
            if user:
                return dict(user)
    except Exception as e:
        print(f"JWT Error: {e}")
        return None
    return None

def require_token(view_func):
    @wraps(view_func)
    def wrapped(*args, **kwargs):
        user = current_user()
        if user is None:
            return jsonify({"success": False, "error": "Authentication required"}), 401
        g.current_user = user
        return view_func(*args, **kwargs)
    return wrapped

def require_role(*roles: str):
    def decorator(view_func):
        @wraps(view_func)
        @require_token
        def wrapped(*args, **kwargs):
            user_role = g.current_user["role"]
            if user_role not in roles and user_role != "admin":
                return jsonify({"success": False, "error": "Forbidden"}), 403
            return view_func(*args, **kwargs)
        return wrapped
    return decorator
