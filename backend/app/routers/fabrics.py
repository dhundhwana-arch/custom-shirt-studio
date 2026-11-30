from fastapi import APIRouter
from app.database import fetch_all, fetch_one, get_conn

router = APIRouter(prefix="/api/fabrics", tags=["fabrics"])

@router.get("")
def list_fabrics():
    with get_conn() as conn:
        fabrics = fetch_all(conn, "SELECT id, code, name, weave, color_hex, available, is_demo, notes FROM fabrics ORDER BY id ASC")
        cfg = fetch_one(conn, "SELECT allow_customer_own_fabric FROM business_settings WHERE id = 1")
    return {
        "allow_customer_own_fabric": bool(cfg["allow_customer_own_fabric"]) if cfg else True,
        "fabrics": [
            {
                **f,
                "available": bool(f["available"]),
                "is_demo": bool(f["is_demo"]),
            }
            for f in fabrics
        ],
    }
