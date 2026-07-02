"""SQLite persistence — create the cars table and seed it from cars.csv."""
from __future__ import annotations

import csv
import sqlite3
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DB_PATH = BASE_DIR / "cars.db"
CSV_PATH = BASE_DIR / "data" / "cars.csv"


def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    """Create the table and seed from CSV. Idempotent — safe on every startup."""
    conn = get_connection()
    try:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS cars (
                id            INTEGER PRIMARY KEY,
                make          TEXT    NOT NULL,
                model         TEXT    NOT NULL,
                variant       TEXT    NOT NULL,
                price_inr     INTEGER NOT NULL,
                body_type     TEXT    NOT NULL,
                fuel          TEXT    NOT NULL,
                mileage_kmpl  REAL    NOT NULL,
                safety_rating INTEGER NOT NULL,
                seats         INTEGER NOT NULL,
                review        TEXT    NOT NULL
            )
            """
        )
        already_seeded = conn.execute("SELECT COUNT(*) FROM cars").fetchone()[0]
        if not already_seeded and CSV_PATH.exists():
            with CSV_PATH.open(newline="", encoding="utf-8") as f:
                rows = [
                    (
                        int(r["id"]), r["make"], r["model"], r["variant"],
                        int(r["price_inr"]), r["body_type"], r["fuel"],
                        float(r["mileage_kmpl"]), int(r["safety_rating"]),
                        int(r["seats"]), r["review"],
                    )
                    for r in csv.DictReader(f)
                ]
            conn.executemany("INSERT INTO cars VALUES (?,?,?,?,?,?,?,?,?,?,?)", rows)
            conn.commit()
    finally:
        conn.close()


def fetch_all_cars() -> list[dict]:
    conn = get_connection()
    try:
        rows = conn.execute("SELECT * FROM cars ORDER BY id").fetchall()
        return [dict(r) for r in rows]
    finally:
        conn.close()


def fetch_car(car_id: int) -> dict | None:
    conn = get_connection()
    try:
        row = conn.execute("SELECT * FROM cars WHERE id = ?", (car_id,)).fetchone()
        return dict(row) if row else None
    finally:
        conn.close()
