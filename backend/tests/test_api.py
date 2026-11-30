import os
import tempfile
import unittest
from fastapi.testclient import TestClient

# Configure isolated temporary SQLite DB before importing app
_tmp = tempfile.NamedTemporaryFile(suffix=".db", delete=False)
_tmp.close()
os.environ["DATABASE_URL"] = f"sqlite:///{_tmp.name}"
os.environ["ADMIN_USERNAME"] = "owner"
os.environ["ADMIN_PASSWORD"] = "test-owner-pass-123"
os.environ["JWT_SECRET"] = "test-jwt-secret-key"

from app.main import app  # noqa: E402
from app.database import init_db  # noqa: E402
from app.auth import ensure_default_owner  # noqa: E402

class CustomShirtStudioApiTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        init_db()
        ensure_default_owner()
        cls.client = TestClient(app)

    @classmethod
    def tearDownClass(cls):
        if os.path.exists(_tmp.name):
            os.remove(_tmp.name)

    def _admin_headers(self):
        res = self.client.post("/api/admin/login", json={"username": "owner", "password": "test-owner-pass-123"})
        self.assertEqual(res.status_code, 200)
        token = res.json()["access_token"]
        return {"Authorization": f"Bearer {token}"}

    def test_single_shirt_pricing_defaults_to_pending_not_set_rate(self):
        res = self.client.get("/api/pricing/estimate?urgency=regular")
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertEqual(data["estimate_status"], "price_estimate_pending")
        self.assertIsNone(data["approved_amount_inr"])
        self.assertIn("shirt-and-pant set only", data["reference_set_note"])

    def test_upi_config_defaults_to_demo_without_invented_qr(self):
        res = self.client.get("/api/payments/upi-config")
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertFalse(data["owner_qr_configured"])
        self.assertTrue(data["demo_mode"])
        self.assertIsNone(data["qr_image_url"])

    def test_order_lifecycle_payment_separation_and_note_isolation(self):
        # 1. Create order with Bring Own Fabric (price pending)
        order_payload = {
            "customer_name": "Aarav Patel",
            "customer_phone": "9876543210",
            "fabric_source": "customer_own",
            "fabric_note": "Customer bringing white cotton",
            "design": {
                "collar": "Spread",
                "sleeves": "Full",
                "cuffs": "Single Barrel",
                "pockets": "Left Chest",
                "buttons": "Pearl White",
                "thread": "Matching",
                "color": "#F8F9FA",
                "fit": "Regular",
            },
            "measurements": {"unit": "in", "collar": 15.5, "chest": 40, "waist": 34, "shoulder": 18, "sleeve_length": 24.5, "shirt_length": 29},
            "urgency": "regular",
            "payment_method": "upi_qr",
        }
        create_res = self.client.post("/api/orders", json=order_payload)
        self.assertEqual(create_res.status_code, 201)
        order = create_res.json()
        code = order["order_code"]
        self.assertEqual(order["estimate_status"], "price_estimate_pending")
        self.assertEqual(order["payment_status"], "Not Paid")
        self.assertEqual(order["tailoring_status"], "Order Placed")

        # 2. Cannot submit UPI reference while price is still pending
        ref_blocked = self.client.post(f"/api/payments/{code}/submit-reference", json={"upi_reference_id": "UTR123456789"})
        self.assertEqual(ref_blocked.status_code, 400)

        # 3. Reject forbidden credential fields (UPI PIN / OTP)
        headers = self._admin_headers()
        upd = self.client.patch(
            f"/api/admin/orders/{code}",
            headers=headers,
            json={"tailoring_status": "Fabric Checked", "approved_amount_inr": 350},
        )
        self.assertEqual(upd.status_code, 200)

        pin_attempt = self.client.post(
            f"/api/payments/{code}/submit-reference",
            json={"upi_reference_id": "UTR123456789", "upi_pin": "1234"},
        )
        self.assertEqual(pin_attempt.status_code, 400)

        # 4. Submitting UPI reference sets Verification Pending (NEVER Paid)
        ref_ok = self.client.post(
            f"/api/payments/{code}/submit-reference",
            json={"upi_reference_id": "UTR987654321"},
        )
        self.assertEqual(ref_ok.status_code, 200)
        self.assertEqual(ref_ok.json()["payment_status"], "Verification Pending")

        # 5. Add internal admin note and verify it NEVER leaks to customer tracking
        note_res = self.client.post(
            f"/api/admin/orders/{code}/notes",
            headers=headers,
            json={"note": "Internal: extra shoulder taper requested"},
        )
        self.assertEqual(note_res.status_code, 201)

        cust_view = self.client.get(f"/api/orders/{code}")
        self.assertEqual(cust_view.status_code, 200)
        self.assertNotIn("internal_notes", cust_view.json())
        self.assertEqual(cust_view.json()["payment_status"], "Verification Pending")
        self.assertEqual(cust_view.json()["tailoring_status"], "Fabric Checked")

        # 6. Only authenticated owner/verifier can mark Paid
        unauth_verify = self.client.post(f"/api/admin/payments/{code}/verify", json={"payment_status": "Paid"})
        self.assertEqual(unauth_verify.status_code, 401)

        auth_verify = self.client.post(
            f"/api/admin/payments/{code}/verify",
            headers=headers,
            json={"payment_status": "Paid", "note": "Verified in bank statement"},
        )
        self.assertEqual(auth_verify.status_code, 200)
        self.assertEqual(auth_verify.json()["payment_status"], "Paid")

        # 7. Audit log recorded actions
        audit = self.client.get("/api/admin/audit", headers=headers)
        self.assertEqual(audit.status_code, 200)
        actions = [entry["action"] for entry in audit.json()["logs"]]
        self.assertIn("verify_payment", actions)
        self.assertIn("add_internal_note", actions)

if __name__ == "__main__":
    unittest.main()
