import base64
import hashlib
import hmac
import json
import secrets
import time
from typing import Any, Dict, Optional
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from app.config import settings
from app.database import execute, fetch_one, get_conn, utc_now

bearer_scheme = HTTPBearer(auto_error=False)

def hash_password(password: str, salt: Optional[str] = None) -> str:
    salt_val = salt or secrets.token_hex(16)
    dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt_val.encode("utf-8"), 120_000)
    return f"pbkdf2_sha256${salt_val}${dk.hex()}"

def verify_password(password: str, stored_hash: str) -> bool:
    try:
        algo, salt_val, expected_hex = stored_hash.split("$", 2)
        if algo != "pbkdf2_sha256":
            return False
        candidate = hash_password(password, salt_val)
        return hmac.compare_digest(candidate, stored_hash)
    except ValueError:
        return False

def _b64url(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode("ascii")

def _b64url_decode(data: str) -> bytes:
    pad = "=" * (-len(data) % 4)
    return base64.urlsafe_b64decode(data + pad)

def create_access_token(payload: Dict[str, Any], ttl_seconds: int = 28800) -> str:
    header = {"alg": "HS256", "typ": "JWT"}
    body = dict(payload)
    body["exp"] = int(time.time()) + ttl_seconds
    h_b64 = _b64url(json.dumps(header, separators=(",", ":")).encode("utf-8"))
    b_b64 = _b64url(json.dumps(body, separators=(",", ":")).encode("utf-8"))
    sig = hmac.new(settings.jwt_secret.encode("utf-8"), f"{h_b64}.{b_b64}".encode("utf-8"), hashlib.sha256).digest()
    return f"{h_b64}.{b_b64}.{_b64url(sig)}"

def decode_access_token(token: str) -> Dict[str, Any]:
    parts = token.split(".")
    if len(parts) != 3:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token format")
    h_b64, b_b64, sig_b64 = parts
    expected_sig = hmac.new(
        settings.jwt_secret.encode("utf-8"),
        f"{h_b64}.{b_b64}".encode("utf-8"),
        hashlib.sha256,
    ).digest()
    if not hmac.compare_digest(_b64url(expected_sig), sig_b64):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token signature")
    payload = json.loads(_b64url_decode(b_b64).decode("utf-8"))
    if payload.get("exp", 0) < int(time.time()):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token expired")
    return payload

def ensure_default_owner() -> None:
    with get_conn() as conn:
        existing = fetch_one(conn, "SELECT id FROM staff_users WHERE username = ?", (settings.admin_username,))
        if not existing:
            execute(
                conn,
                "INSERT INTO staff_users (username, password_hash, role, can_verify_payments, active, created_at) VALUES (?, ?, 'owner', 1, 1, ?)",
                (settings.admin_username, hash_password(settings.admin_password), utc_now()),
            )

def require_staff(creds: Optional[HTTPAuthorizationCredentials] = Depends(bearer_scheme)) -> Dict[str, Any]:
    if not creds:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Authentication required")
    return decode_access_token(creds.credentials)

def require_payment_verifier(user: Dict[str, Any] = Depends(require_staff)) -> Dict[str, Any]:
    if not user.get("can_verify_payments") and user.get("role") != "owner":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Payment verification permission required")
    return user
