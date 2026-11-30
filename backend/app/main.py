from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.auth import ensure_default_owner
from app.config import settings
from app.database import init_db
from app.routers import admin, fabrics, orders, payments, pricing

app = FastAPI(title="Custom Shirt Studio API", version="1.0.0")

origins = [o.strip() for o in settings.cors_origins.split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def on_startup():
    init_db()
    ensure_default_owner()

@app.get("/api/health")
def health():
    return {"status": "ok", "service": "custom-shirt-studio-api"}

app.include_router(fabrics.router)
app.include_router(pricing.router)
app.include_router(orders.router)
app.include_router(payments.router)
app.include_router(admin.router)
