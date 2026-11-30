import json
import secrets
from fastapi import APIRouter, HTTPException
from app.database import execute, fetch_one, get_conn, utc_now
from app.schemas import OrderCreateRequest, dump_json

router = APIRouter(prefix="/api/orders", tags=["orders"])

def _serialize_customer_order(row: dict) -> dict:
    # Strictly excludes internal admin notes and internal-only fields
    return {
        "order_code": row["order_code"],
        "customer_name": row["customer_name"],
        "fabric_source": row["fabric_source"],
        "fabric_code": row["fabric_code"],
        "fabric_note": row["fabric_note"],
        "design": json.loads(row["design_json"]),
        "measurements": json.loads(row["measurements_json"]),
        "urgency": row["urgency"],
        "estimate_status": row["estimate_status"],
        "approved_amount_inr": row["approved_amount_inr"],
        "tailoring_status": row["tailoring_status"],
        "payment_status": row["payment_status"],
        "payment_method": row["payment_method"],
        "upi_reference_id": row["upi_reference_id"],
        "created_at": row["created_at"],
        "updated_at": row["updated_at"],
    }

@router.post("", status_code=201)
def create_order(payload: OrderCreateRequest):
    with get_conn() as conn:
        cfg = fetch_one(conn, "SELECT * FROM business_settings WHERE id = 1")
        if payload.fabric_source == "studio":
            if not payload.fabric_code:
                raise HTTPException(status_code=400, detail="fabric_code is required for studio fabric orders")
            fab = fetch_one(conn, "SELECT code, available FROM fabrics WHERE code = ?", (payload.fabric_code,))
            if not fab or not fab["available"]:
                raise HTTPException(status_code=400, detail="Selected studio fabric is not available")

        single_rate = None
        if cfg:
            single_rate = cfg["single_shirt_urgent_inr"] if payload.urgency == "urgent" else cfg["single_shirt_regular_inr"]

        estimate_status = "approved" if single_rate is not None else "price_estimate_pending"
        order_code = f"CSS-{secrets.token_hex(3).upper()}"
        now = utc_now()

        execute(
            conn,
            """
            INSERT INTO orders (
                order_code, customer_name, customer_phone, fabric_source, fabric_code,
                fabric_note, design_json, measurements_json, urgency, estimate_status,
                approved_amount_inr, tailoring_status, payment_status, payment_method,
                created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Order Placed', 'Not Paid', ?, ?, ?)
            """,
            (
                order_code,
                payload.customer_name.strip(),
                payload.customer_phone.strip(),
                payload.fabric_source,
                payload.fabric_code,
                payload.fabric_note.strip(),
                dump_json(payload.design),
                dump_json(payload.measurements),
                payload.urgency,
                estimate_status,
                single_rate,
                payload.payment_method,
                now,
                now,
            ),
        )
        created = fetch_one(conn, "SELECT * FROM orders WHERE order_code = ?", (order_code,))
    return _serialize_customer_order(created)

@router.get("/{order_code}")
def get_order_status(order_code: str):
    with get_conn() as conn:
        row = fetch_one(conn, "SELECT * FROM orders WHERE order_code = ?", (order_code.upper(),))
    if not row:
        raise HTTPException(status_code=404, detail="Order not found")
    return _serialize_customer_order(row)
