# Custom Shirt Studio

Digital custom-tailoring platform for a real family tailoring business — featuring a **Visual Shirt Design Studio** (2D SVG + lazy-loaded 3D preview), **Installable PWA** shell, **Safe Owner-Verified UPI QR Payment Flow**, and a separate **Admin Dashboard**.

- **Project Owner & Developer:** Divyesh Bambhaniya
- **Architecture:** React + TypeScript + Vite + Tailwind CSS (Frontend) & FastAPI + SQLite/PostgreSQL (Backend)

## Real Business Guardrails
- Customers generally bring their own fabric (**Bring Own Fabric** is a first-class option alongside studio fabrics).
- Approximate workshop capacity: **2 shirt-and-pant sets per day** (no automated delivery promises).
- Known workshop reference rate (**₹450 regular / ₹500 urgent**) applies strictly to a **complete shirt-and-pant set**, never to a single custom shirt.
- Single-shirt pricing defaults to **`Price estimate pending`** until the owner configures approved single-shirt rates in Admin Settings.

## UPI Payment Security
- No UPI ID, QR code, bank account, merchant name, or payment status is hardcoded or invented.
- Prototype/unconfigured QR screens are clearly labeled **`DEMO`**.
- The app never asks for or stores UPI PIN, OTP, bank passwords, card PINs, or banking logins.
- Submitting a UPI reference moves payment status strictly to **`Verification Pending`** — never **`Paid`**. Only verified owner confirmation in the Admin Dashboard (or a future verified payment gateway) can mark an order **`Paid`**.
- Payment status is strictly separate from tailoring order status and internal admin notes.

## Quick Start (Local / Termux)

### 1. Backend (FastAPI)
```bash
cd backend
cp ../.env.example .env
# Edit .env with your own ADMIN_PASSWORD and JWT_SECRET
# On Termux (SQLite local dev):
pip install fastapi uvicorn pydantic python-multipart
# On Linux/Render (with PostgreSQL):
# pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### 2. Frontend (React + Vite + Tailwind + PWA)
```bash
cd frontend
npm install
npm run dev
```

### 3. Run Backend Tests
```bash
cd backend
python3 -m unittest discover -s tests -v
```

## Honest Implementation Status
- **Implemented:** Project structure, FastAPI backend (SQLite local + PostgreSQL `DATABASE_URL` ready), role-based admin auth, order/measurement/pricing/payment/audit APIs, React + TypeScript + Tailwind Visual Shirt Design Studio (2D SVG + lazy 3D preview + Undo/Redo/Reset + mobile step wizard), PWA manifest/service worker/offline fallback, Admin Dashboard UI.
- **Demo / Placeholder:** Sample studio fabric swatches (`DEMO`), empty owner UPI QR frame (`DEMO` until owner uploads real QR via Admin Settings).
- **Pending Owner Input & Real-Device Verification:** Real single-shirt stitching rates, owner's real UPI QR image (stored outside Git), `npm install` + `vite build` on your local/CI environment, and real Android/desktop browser PWA installation testing.
