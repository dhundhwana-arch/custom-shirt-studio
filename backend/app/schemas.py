import json
from typing import Any, Dict, Literal, Optional, Set
from pydantic import BaseModel, Field

TAILORING_STATUSES = (
    "Order Placed",
    "Fabric Checked",
    "Cutting",
    "Stitching",
    "Finishing",
    "Ready for Pickup",
)

PAYMENT_STATUSES = (
    "Not Paid",
    "Verification Pending",
    "Paid",
    "Payment Failed",
    "Refund Pending",
    "Refunded",
)

FORBIDDEN_PAYMENT_FIELDS = {"upi_pin", "otp", "bank_password", "card_pin", "banking_login", "cvv"}

def dump_dict(model: BaseModel) -> Dict[str, Any]:
    if hasattr(model, "model_dump"):
        return model.model_dump()
    return model.dict()

def dump_json(model: BaseModel) -> str:
    return json.dumps(dump_dict(model))

def get_extra_keys(model: BaseModel) -> Set[str]:
    if hasattr(model, "model_extra") and model.model_extra:
        return set(model.model_extra.keys())
    known = set(getattr(model, "__fields__", {}).keys())
    return set(dump_dict(model).keys()) - known

class ShirtDesignConfig(BaseModel):
    collar: str = Field(..., min_length=1, max_length=60)
    sleeves: str = Field(..., min_length=1, max_length=60)
    cuffs: str = Field(..., min_length=1, max_length=60)
    pockets: str = Field(..., min_length=1, max_length=60)
    buttons: str = Field(..., min_length=1, max_length=60)
    thread: str = Field(..., min_length=1, max_length=60)
    color: str = Field(..., min_length=3, max_length=30)
    fit: str = Field(..., min_length=1, max_length=40)

class MeasurementsInput(BaseModel):
    unit: Literal["in", "cm"] = "in"
    in_shop_measurement: bool = False
    collar: Optional[float] = Field(default=None, ge=10, le=60)
    chest: Optional[float] = Field(default=None, ge=24, le=160)
    waist: Optional[float] = Field(default=None, ge=22, le=160)
    shoulder: Optional[float] = Field(default=None, ge=12, le=70)
    sleeve_length: Optional[float] = Field(default=None, ge=6, le=95)
    shirt_length: Optional[float] = Field(default=None, ge=18, le=105)

class OrderCreateRequest(BaseModel):
    customer_name: str = Field(..., min_length=2, max_length=100)
    customer_phone: str = Field(..., min_length=8, max_length=20)
    fabric_source: Literal["customer_own", "studio"] = "customer_own"
    fabric_code: Optional[str] = None
    fabric_note: str = Field(default="", max_length=250)
    design: ShirtDesignConfig
    measurements: MeasurementsInput
    urgency: Literal["regular", "urgent"] = "regular"
    payment_method: Literal["upi_qr", "pay_at_workshop"] = "upi_qr"

class UpiReferenceSubmitRequest(BaseModel):
    upi_reference_id: str = Field(..., min_length=6, max_length=64)

    class Config:
        extra = "allow"

class AdminLoginRequest(BaseModel):
    username: str
    password: str

class AdminOrderStatusUpdate(BaseModel):
    tailoring_status: Literal[
        "Order Placed",
        "Fabric Checked",
        "Cutting",
        "Stitching",
        "Finishing",
        "Ready for Pickup",
    ]
    approved_amount_inr: Optional[int] = Field(default=None, ge=1, le=100000)

class AdminPaymentVerifyRequest(BaseModel):
    payment_status: Literal["Paid", "Payment Failed", "Refund Pending", "Refunded"]
    note: str = Field(default="", max_length=300)

class AdminInternalNoteCreate(BaseModel):
    note: str = Field(..., min_length=1, max_length=500)

class AdminSettingsUpdate(BaseModel):
    workshop_daily_capacity_sets: Optional[int] = Field(default=None, ge=1, le=50)
    single_shirt_regular_inr: Optional[int] = Field(default=None, ge=1, le=50000)
    single_shirt_urgent_inr: Optional[int] = Field(default=None, ge=1, le=50000)
    allow_customer_own_fabric: Optional[bool] = None
    collect_upi_reference: Optional[bool] = None

class FabricCreateUpdate(BaseModel):
    code: str = Field(..., min_length=2, max_length=40)
    name: str = Field(..., min_length=2, max_length=100)
    weave: str = Field(..., min_length=2, max_length=50)
    color_hex: str = Field(..., min_length=4, max_length=16)
    available: bool = True
    is_demo: bool = False
    notes: str = ""
