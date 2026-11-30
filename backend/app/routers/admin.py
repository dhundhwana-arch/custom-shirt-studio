import json
import os
from pathlib import Path
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from app.auth import create_access_token, require_payment_verifier, require_staff, verify_password
from app.config import settings
from app.database import execute, fetch_all, fetch_one, get_conn, record_audit, utc_now
from app.schemas import (
    AdminInternalNoteCreate,
    AdminLoginRequest,
    AdminOrderStatusUpdate,
    AdminPaymentVerifyRequest,
    AdminSettingsUpdate,
    FabricCreateUpdate,
    dump_dict,
)

router = APIRouter(prefix="/api/admin", tags=["admin"])

@router.post("/login")
def admin_login(payload: AdminLoginRequest):
    with get_conn() as conn:
        user = fetch_one(conn, "SELECT * FROM staff_users WHERE username = ? AND active = 1", (payload.username,))
    if not user or not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = create_access_token(
        {
            "sub": user["username"],
            "role": user["role"],
            "can_verify_payments": bool(user["can_verify_payments"]),
        }
    )
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "username": user["username"],
            "role": user["role"],
            "can_verify_payments": bool(user["can_verify_payments"]),
        },
    }

@router.get("/orders")
def list_admin_orders(user=Depends(require_staff)):
    with get_conn() as conn:
        orders = fetch_all(conn, "SELECT * FROM orders ORDER BY id DESC")
        notes = fetch_all(conn, "SELECT * FROM internal_notes ORDER BY id DESC")
    notes_by_order = {}
    for n in notes:
        notes_by_order.setdefault(n["order_code"], []).append(n)
    return {
        "orders": [
            {
                **o,
                "design": json.loads(o["design_json"]),
                "measurements": json.loads(o["measurements_json"]),
                "internal_notes": notes_by_order.get(o["order_code"], []),
            }
            for o in orders
        ]
    }

@router.patch("/orders/{order_code}")
def update_order(order_code: str, payload: AdminOrderStatusUpdate, user=Depends(require_staff)):
    with get_conn() as conn:
        order = fetch_one(conn, "SELECT * FROM orders WHERE order_code = ?", (order_code.upper(),))
        if not order:
            raise HTTPException(status_code=404, detail="Order not found")

        new_amount = payload.approved_amount_inr if payload.approved_amount_inr is not None else order["approved_amount_inr"]
        new_est_status = "approved" if new_amount is not None else order["estimate_status"]
        execute(
            conn,
            "UPDATE orders SET tailoring_status = ?, approved_amount_inr = ?, estimate_status = ?, updated_at = ? WHERE order_code = ?",
            (payload.tailoring_status, new_amount, new_est_status, utc_now(), order["order_code"]),
        )
        record_audit(
            conn,
            user["sub"],
            "update_order",
            "order",
            order["order_code"],
            {
                "from_tailoring_status": order["tailoring_status"],
                "to_tailoring_status": payload.tailoring_status,
                "approved_amount_inr": new_amount,
            },
        )
    return {"order_code": order["order_code"], "tailoring_status": payload.tailoring_status, "approved_amount_inr": new_amount}

@router.post("/orders/{order_code}/notes", status_code=201)
def add_internal_note(order_code: str, payload: AdminInternalNoteCreate, user=Depends(require_staff)):
    with get_conn() as conn:
        order = fetch_one(conn, "SELECT order_code FROM orders WHERE order_code = ?", (order_code.upper(),))
        if not order:
            raise HTTPException(status_code=404, detail="Order not found")
        execute(
            conn,
            "INSERT INTO internal_notes (order_code, author, note, created_at) VALUES (?, ?, ?, ?)",
            (order["order_code"], user["sub"], payload.note.strip(), utc_now()),
        )
        record_audit(conn, user["sub"], "add_internal_note", "order", order["order_code"], {"note_length": len(payload.note)})
    return {"status": "saved", "visibility": "internal_admin_only"}

@router.get("/payments/queue")
def payment_verification_queue(user=Depends(require_payment_verifier)):
    with get_conn() as conn:
        rows = fetch_all(
            conn,
            "SELECT order_code, customer_name, approved_amount_inr, payment_status, upi_reference_id, updated_at FROM orders WHERE payment_status IN ('Verification Pending', 'Not Paid', 'Payment Failed', 'Refund Pending') ORDER BY id DESC",
        )
    return {"queue": rows}

@router.post("/payments/{order_code}/verify")
def verify_payment(order_code: str, payload: AdminPaymentVerifyRequest, user=Depends(require_payment_verifier)):
    with get_conn() as conn:
        order = fetch_one(conn, "SELECT * FROM orders WHERE order_code = ?", (order_code.upper(),))
        if not order:
            raise HTTPException(status_code=404, detail="Order not found")
        now = utc_now()
        execute(
            conn,
            "UPDATE orders SET payment_status = ?, payment_verified_by = ?, payment_verified_at = ?, updated_at = ? WHERE order_code = ?",
            (payload.payment_status, user["sub"], now, now, order["order_code"]),
        )
        record_audit(
            conn,
            user["sub"],
            "verify_payment",
            "payment",
            order["order_code"],
            {
                "from_status": order["payment_status"],
                "to_status": payload.payment_status,
                "upi_reference_id": order["upi_reference_id"],
                "note": payload.note,
            },
        )
    return {"order_code": order["order_code"], "payment_status": payload.payment_status, "verified_by": user["sub"]}

@router.get("/settings")
def get_admin_settings(user=Depends(require_staff)):
    with get_conn() as conn:
        cfg = fetch_one(conn, "SELECT * FROM business_settings WHERE id = 1")
    return {
        **cfg,
        "allow_customer_own_fabric": bool(cfg["allow_customer_own_fabric"]),
        "collect_upi_reference": bool(cfg["collect_upi_reference"]),
        "owner_qr_configured": bool(cfg["owner_qr_image_path"] and os.path.exists(cfg["owner_qr_image_path"])),
    }

@router.patch("/settings")
def update_admin_settings(payload: AdminSettingsUpdate, user=Depends(require_payment_verifier)):
    with get_conn() as conn:
        cfg = fetch_one(conn, "SELECT * FROM business_settings WHERE id = 1")
        updates = {
            "workshop_daily_capacity_sets": payload.workshop_daily_capacity_sets if payload.workshop_daily_capacity_sets is not None else cfg["workshop_daily_capacity_sets"],
            "single_shirt_regular_inr": payload.single_shirt_regular_inr if payload.single_shirt_regular_inr is not None else cfg["single_shirt_regular_inr"],
            "single_shirt_urgent_inr": payload.single_shirt_urgent_inr if payload.single_shirt_urgent_inr is not None else cfg["single_shirt_urgent_inr"],
            "allow_customer_own_fabric": int(payload.allow_customer_own_fabric) if payload.allow_customer_own_fabric is not None else cfg["allow_customer_own_fabric"],
            "collect_upi_reference": int(payload.collect_upi_reference) if payload.collect_upi_reference is not None else cfg["collect_upi_reference"],
        }
        execute(
            conn,
            """
            UPDATE business_settings
            SET workshop_daily_capacity_sets = ?, single_shirt_regular_inr = ?, single_shirt_urgent_inr = ?,
                allow_customer_own_fabric = ?, collect_upi_reference = ?, updated_at = ?
            WHERE id = 1
            """,
            (
                updates["workshop_daily_capacity_sets"],
                updates["single_shirt_regular_inr"],
                updates["single_shirt_urgent_inr"],
                updates["allow_customer_own_fabric"],
                updates["collect_upi_reference"],
                utc_now(),
            ),
        )
        record_audit(conn, user["sub"], "update_settings", "business_settings", "1", updates)
    return {"status": "updated", **updates}

@router.post("/settings/upi-qr")
async def upload_owner_upi_qr(file: UploadFile = File(...), user=Depends(require_payment_verifier)):
    if file.content_type not in {"image/png", "image/jpeg", "image/webp"}:
        raise HTTPException(status_code=400, detail="Only PNG, JPEG, or WebP QR images are allowed")
    ext = ".png" if file.content_type == "image/png" else (".webp" if file.content_type == "image/webp" else ".jpg")
    upload_dir = Path(settings.upload_dir)
    upload_dir.mkdir(parents=True, exist_ok=True)
    target = upload_dir / f"owner_upi_qr{ext}"
    data = await file.read()
    if len(data) > 2 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="QR image must be under 2 MB")
    target.write_bytes(data)
    with get_conn() as conn:
        execute(conn, "UPDATE business_settings SET owner_qr_image_path = ?, updated_at = ? WHERE id = 1", (str(target), utc_now()))
        record_audit(conn, user["sub"], "upload_upi_qr", "business_settings", "1", {"content_type": file.content_type, "size_bytes": len(data)})
    return {"status": "uploaded", "owner_qr_configured": True}

@router.post("/fabrics", status_code=201)
def upsert_fabric(payload: FabricCreateUpdate, user=Depends(require_staff)):
    with get_conn() as conn:
        existing = fetch_one(conn, "SELECT id FROM fabrics WHERE code = ?", (payload.code,))
        if existing:
            execute(
                conn,
                "UPDATE fabrics SET name=?, weave=?, color_hex=?, available=?, is_demo=?, notes=? WHERE code=?",
                (payload.name, payload.weave, payload.color_hex, int(payload.available), int(payload.is_demo), payload.notes, payload.code),
            )
        else:
            execute(
                conn,
                "INSERT INTO fabrics (code, name, weave, color_hex, available, is_demo, notes) VALUES (?, ?, ?, ?, ?, ?, ?)",
                (payload.code, payload.name, payload.weave, payload.color_hex, int(payload.available), int(payload.is_demo), payload.notes),
            )
        record_audit(conn, user["sub"], "upsert_fabric", "fabric", payload.code, dump_dict(payload))
    return {"status": "saved", "code": payload.code}

@router.get("/audit")
def list_audit_logs(user=Depends(require_staff)):
    with get_conn() as conn:
        logs = fetch_all(conn, "SELECT * FROM audit_logs ORDER BY id DESC LIMIT 100")
    return {"logs": [{**l, "details": json.loads(l["details_json"])} for l in logs]}
