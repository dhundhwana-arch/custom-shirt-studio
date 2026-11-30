from fastapi import APIRouter, Query
from app.database import fetch_one, get_conn

router = APIRouter(prefix="/api/pricing", tags=["pricing"])

@router.get("/estimate")
def get_shirt_estimate(urgency: str = Query(default="regular", pattern="^(regular|urgent)$")):
    with get_conn() as conn:
        cfg = fetch_one(conn, "SELECT * FROM business_settings WHERE id = 1")
    if not cfg:
        return {
            "estimate_status": "price_estimate_pending",
            "approved_amount_inr": None,
            "message": "Price estimate pending — business pricing not configured.",
        }

    single_rate = cfg["single_shirt_urgent_inr"] if urgency == "urgent" else cfg["single_shirt_regular_inr"]
    if single_rate is None:
        return {
            "estimate_status": "price_estimate_pending",
            "approved_amount_inr": None,
            "urgency": urgency,
            "reference_set_note": (
                f"Workshop reference rate (₹{cfg['reference_set_regular_inr']} regular / "
                f"₹{cfg['reference_set_urgent_inr']} urgent) applies to a full shirt-and-pant set only, "
                "not a single custom shirt."
            ),
            "message": "Price estimate pending — owner will confirm your single-shirt stitching estimate.",
        }

    return {
        "estimate_status": "approved",
        "approved_amount_inr": int(single_rate),
        "urgency": urgency,
        "message": "Approved single-shirt stitching estimate (fabric cost excluded when bringing own fabric).",
    }
