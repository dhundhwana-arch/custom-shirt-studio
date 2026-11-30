import os
from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse
from app.database import execute, fetch_one, get_conn, utc_now
from app.schemas import FORBIDDEN_PAYMENT_FIELDS, UpiReferenceSubmitRequest, get_extra_keys

router = APIRouter(prefix="/api/payments", tags=["payments"])

@router.get("/upi-config")
def get_upi_config():
    with get_conn() as conn:
        cfg = fetch_one(conn, "SELECT collect_upi_reference, owner_qr_image_path FROM business_settings WHERE id = 1")
    qr_path = cfg["owner_qr_image_path"] if cfg else None
    has_qr = bool(qr_path and os.path.exists(qr_path))
    return {
        "owner_qr_configured": has_qr,
        "demo_mode": not has_qr,
        "collect_upi_reference": bool(cfg["collect_upi_reference"]) if cfg else True,
        "qr_image_url": "/api/payments/upi-qr-image" if has_qr else None,
        "security_notice": (
            "Scan using your own UPI app. Custom Shirt Studio never asks for UPI PIN, OTP, or bank passwords. "
            "Orders remain Verification Pending until confirmed by the owner."
        ),
    }

@router.get("/upi-qr-image")
def serve_owner_qr():
    with get_conn() as conn:
        cfg = fetch_one(conn, "SELECT owner_qr_image_path FROM business_settings WHERE id = 1")
    qr_path = cfg["owner_qr_image_path"] if cfg else None
    if not qr_path or not os.path.exists(qr_path):
        raise HTTPException(status_code=404, detail="Owner UPI QR code not uploaded yet")
    return FileResponse(qr_path)

@router.post("/{order_code}/submit-reference")
def submit_upi_reference(order_code: str, payload: UpiReferenceSubmitRequest):
    # Security check: reject any attempt to send sensitive banking credentials
    extra_keys = get_extra_keys(payload)
    if extra_keys & FORBIDDEN_PAYMENT_FIELDS:
        raise HTTPException(
            status_code=400,
            detail="Never submit UPI PIN, OTP, card PIN, or banking passwords.",
        )

    with get_conn() as conn:
        order = fetch_one(conn, "SELECT * FROM orders WHERE order_code = ?", (order_code.upper(),))
        if not order:
            raise HTTPException(status_code=404, detail="Order not found")
        if order["approved_amount_inr"] is None:
            raise HTTPException(
                status_code=400,
                detail="Cannot submit UPI reference while price estimate is pending owner approval.",
            )
        if order["payment_status"] == "Paid":
            raise HTTPException(status_code=400, detail="Order is already verified as Paid.")

        # NEVER mark as Paid on customer submission; strictly Verification Pending
        execute(
            conn,
            "UPDATE orders SET upi_reference_id = ?, payment_status = 'Verification Pending', updated_at = ? WHERE order_code = ?",
            (payload.upi_reference_id.strip(), utc_now(), order["order_code"]),
        )
    return {
        "order_code": order["order_code"],
        "payment_status": "Verification Pending",
        "upi_reference_id": payload.upi_reference_id.strip(),
        "message": "Reference recorded. Payment verification pending owner confirmation.",
    }
