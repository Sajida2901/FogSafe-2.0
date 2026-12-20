"""SQLite database initialization and connection management for FogSafe 2.0."""

import os
import sqlite3
from flask import g
from config import Config


def get_db_connection(db_path=None):
    """Create a standalone SQLite connection with row dictionary access."""
    path = db_path or Config.DATABASE_PATH
    os.makedirs(os.path.dirname(path), exist_ok=True)
    conn = sqlite3.connect(path)
    conn.row_factory = sqlite3.Row
    return conn


def get_db():
    """Return a request-scoped SQLite connection."""
    if "db" not in g:
        g.db = get_db_connection()
    return g.db


def close_db(_error=None):
    """Close the request-scoped SQLite connection at teardown."""
    db = g.pop("db", None)
    if db is not None:
        db.close()


def init_db(db_path=None):
    """Initialize database schema for user preferences, settings, and recent searches."""
    conn = get_db_connection(db_path)
    try:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS user_preferences (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                client_id TEXT UNIQUE NOT NULL,
                preferred_language TEXT NOT NULL DEFAULT 'en',
                default_vehicle TEXT NOT NULL DEFAULT 'car',
                voice_enabled INTEGER NOT NULL DEFAULT 1,
                voice_rate REAL NOT NULL DEFAULT 1.0,
                welcome_completed INTEGER NOT NULL DEFAULT 0,
                updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS app_settings (
                setting_key TEXT PRIMARY KEY,
                setting_value TEXT NOT NULL,
                updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS route_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                client_id TEXT NOT NULL,
                origin_name TEXT NOT NULL,
                destination_name TEXT NOT NULL,
                distance_km REAL,
                duration_min REAL,
                risk_level TEXT,
                risk_score INTEGER,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            );
            """
        )
        conn.execute(
            """
            INSERT OR IGNORE INTO app_settings (setting_key, setting_value)
            VALUES ('app_version', '2.0.0'), ('experimental_notice_enabled', 'true')
            """
        )
        conn.commit()
    finally:
        conn.close()
