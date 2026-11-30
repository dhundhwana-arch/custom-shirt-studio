import json
import sqlite3
from contextlib import contextmanager
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
from app.config import settings

def utc_now() -> str:
    return datetime.now(timezone.utc).isoformat()

def _is_postgres() -> bool:
    return settings.database_url.startswith("postgresql://") or settings.database_url.startswith("postgres://")

def _sqlite_path() -> str:
    url = settings.database_url
    if url.startswith("sqlite:///"):
        return url.replace("sqlite:///", "", 1)
    return "./custom_shirt_studio.db"

def _adapt_sql(sql: str) -> str:
    if _is_postgres():
        return sql.replace("?", "%s")
    return sql

@contextmanager
def get_conn():
    if _is_postgres():
        import psycopg2
        from psycopg2.extras import RealDictCursor
        conn = psycopg2.connect(settings.database_url, cursor_factory=RealDictCursor)
        try:
            yield conn
            conn.commit()
        except Exception:
            conn.rollback()
            raise
        finally:
            conn.close()
    else:
        conn = sqlite3.connect(_sqlite_path(), check_same_thread=False)
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA foreign_keys = ON;")
        try:
            yield conn
            conn.commit()
        except Exception:
            conn.rollback()
            raise
        finally:
            conn.close()

def fetch_all(conn, sql: str, params: tuple = ()) -> List[Dict[str, Any]]:
    cur = conn.cursor()
    cur.execute(_adapt_sql(sql), params)
    rows = cur.fetchall()
    return [dict(r) for r in rows]

def fetch_one(conn, sql: str, params: tuple = ()) -> Optional[Dict[str, Any]]:
    cur = conn.cursor()
    cur.execute(_adapt_sql(sql), params)
    row = cur.fetchone()
    return dict(row) if row else None

def execute(conn, sql: str, params: tuple = ()) -> None:
    cur = conn.cursor()
    cur.execute(_adapt_sql(sql), params)

def init_db() -> None:
    id_col = "SERIAL PRIMARY KEY" if _is_postgres() else "INTEGER PRIMARY KEY AUTOINCREMENT"
    with get_conn() as conn:
        execute(conn, f"""
            CREATE TABLE IF NOT EXISTS fabrics (
                id {id_col},
                code TEXT UNIQUE NOT NULL,
                name TEXT NOT NULL,
                weave TEXT NOT NULL,
                color_hex TEXT NOT NULL,
                available INTEGER NOT NULL DEFAULT 1,
                is_demo INTEGER NOT NULL DEFAULT 1,
                notes TEXT DEFAULT ''
            );
        """)
        execute(conn, f"""
            CREATE TABLE IF NOT EXISTS business_settings (
                id INTEGER PRIMARY KEY CHECK (id = 1),
                workshop_daily_capacity_sets INTEGER NOT NULL DEFAULT 2,
                reference_set_regular_inr INTEGER NOT NULL DEFAULT 450,
                reference_set_urgent_inr INTEGER NOT NULL DEFAULT 500,
                single_shirt_regular_inr INTEGER,
                single_shirt_urgent_inr INTEGER,
                allow_customer_own_fabric INTEGER NOT NULL DEFAULT 1,
                collect_upi_reference INTEGER NOT NULL DEFAULT 1,
                owner_qr_image_path TEXT,
                updated_at TEXT NOT NULL
            );
        """)
        execute(conn, f"""
            CREATE TABLE IF NOT EXISTS staff_users (
                id {id_col},
                username TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                role TEXT NOT NULL,
                can_verify_payments INTEGER NOT NULL DEFAULT 0,
                active INTEGER NOT NULL DEFAULT 1,
                created_at TEXT NOT NULL
            );
        """)
        execute(conn, f"""
            CREATE TABLE IF NOT EXISTS orders (
                id {id_col},
                order_code TEXT UNIQUE NOT NULL,
                customer_name TEXT NOT NULL,
                customer_phone TEXT NOT NULL,
                fabric_source TEXT NOT NULL,
                fabric_code TEXT,
                fabric_note TEXT DEFAULT '',
                design_json TEXT NOT NULL,
                measurements_json TEXT NOT NULL,
                urgency TEXT NOT NULL DEFAULT 'regular',
                estimate_status TEXT NOT NULL,
                approved_amount_inr INTEGER,
                tailoring_status TEXT NOT NULL DEFAULT 'Order Placed',
                payment_status TEXT NOT NULL DEFAULT 'Not Paid',
                payment_method TEXT NOT NULL DEFAULT 'upi_qr',
                upi_reference_id TEXT,
                payment_verified_by TEXT,
                payment_verified_at TEXT,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );
        """)
        execute(conn, f"""
            CREATE TABLE IF NOT EXISTS internal_notes (
                id {id_col},
                order_code TEXT NOT NULL,
                author TEXT NOT NULL,
                note TEXT NOT NULL,
                created_at TEXT NOT NULL
            );
        """)
        execute(conn, f"""
            CREATE TABLE IF NOT EXISTS audit_logs (
                id {id_col},
                actor TEXT NOT NULL,
                action TEXT NOT NULL,
                entity_type TEXT NOT NULL,
                entity_id TEXT NOT NULL,
                details_json TEXT NOT NULL,
                created_at TEXT NOT NULL
            );
        """)

        # Seed default business settings (honest defaults: single-shirt rates NULL)
        existing_settings = fetch_one(conn, "SELECT id FROM business_settings WHERE id = 1")
        if not existing_settings:
            execute(
                conn,
                """
                INSERT INTO business_settings (
                    id, workshop_daily_capacity_sets, reference_set_regular_inr,
                    reference_set_urgent_inr, single_shirt_regular_inr, single_shirt_urgent_inr,
                    allow_customer_own_fabric, collect_upi_reference, owner_qr_image_path, updated_at
                ) VALUES (1, 2, 450, 500, NULL, NULL, 1, 1, NULL, ?)
                """,
                (utc_now(),),
            )

        # Seed clearly labeled DEMO fabric swatches if empty
        existing_fabrics = fetch_one(conn, "SELECT COUNT(*) as cnt FROM fabrics")
        if existing_fabrics and existing_fabrics["cnt"] == 0:
            demo_fabrics = [
                ("DEMO-POPLIN-WHT", "Crisp Cotton Poplin (DEMO)", "Poplin", "#F8F9FA", 1, 1, "Sample swatch for preview only"),
                ("DEMO-OXFORD-SKY", "Light Oxford Blue (DEMO)", "Oxford", "#D9E6F2", 1, 1, "Sample swatch for preview only"),
                ("DEMO-TWILL-NVY", "Midnight Twill (DEMO)", "Twill", "#1E3A5F", 1, 1, "Sample swatch for preview only"),
                ("DEMO-LINEN-STN", "Natural Stone Linen (DEMO)", "Linen", "#E3DFD7", 1, 1, "Sample swatch for preview only"),
                ("DEMO-CHAMBRAY-SLT", "Slate Chambray (DEMO)", "Chambray", "#6C7A89", 1, 1, "Sample swatch for preview only"),
            ]
            for row in demo_fabrics:
                execute(
                    conn,
                    "INSERT INTO fabrics (code, name, weave, color_hex, available, is_demo, notes) VALUES (?, ?, ?, ?, ?, ?, ?)",
                    row,
                )

def record_audit(conn, actor: str, action: str, entity_type: str, entity_id: str, details: Dict[str, Any]) -> None:
    execute(
        conn,
        "INSERT INTO audit_logs (actor, action, entity_type, entity_id, details_json, created_at) VALUES (?, ?, ?, ?, ?, ?)",
        (actor, action, entity_type, entity_id, json.dumps(details), utc_now()),
    )
