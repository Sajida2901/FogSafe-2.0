"""Data access helpers for user preferences and recent route history."""

from datetime import datetime, timezone
from database.db import get_db_connection

VALID_LANGUAGES = {"en", "te", "hi"}
VALID_VEHICLES = {"car", "bus", "truck"}


def _now_iso():
    return datetime.now(timezone.utc).isoformat()


def get_preferences(client_id="default", db_path=None):
    """Fetch stored preferences for a client ID, creating defaults if missing."""
    conn = get_db_connection(db_path)
    try:
        row = conn.execute(
            "SELECT * FROM user_preferences WHERE client_id = ?", (client_id,)
        ).fetchone()
        if row is None:
            conn.execute(
                """
                INSERT INTO user_preferences (client_id, preferred_language, default_vehicle, voice_enabled, voice_rate, welcome_completed, updated_at)
                VALUES (?, 'en', 'car', 1, 1.0, 0, ?)
                """,
                (client_id, _now_iso()),
            )
            conn.commit()
            row = conn.execute(
                "SELECT * FROM user_preferences WHERE client_id = ?", (client_id,)
            ).fetchone()
        return {
            "client_id": row["client_id"],
            "preferred_language": row["preferred_language"],
            "default_vehicle": row["default_vehicle"],
            "voice_enabled": bool(row["voice_enabled"]),
            "voice_rate": float(row["voice_rate"]),
            "welcome_completed": bool(row["welcome_completed"]),
            "updated_at": row["updated_at"],
        }
    finally:
        conn.close()


def update_preferences(client_id, data, db_path=None):
    """Update validated user preference fields in SQLite."""
    current = get_preferences(client_id, db_path=db_path)
    lang = data.get("preferred_language", current["preferred_language"])
    if lang not in VALID_LANGUAGES:
        raise ValueError("Unsupported language. Choose one of: en, te, hi.")

    vehicle = data.get("default_vehicle", current["default_vehicle"])
    if vehicle not in VALID_VEHICLES:
        raise ValueError("Unsupported vehicle type. Choose one of: car, bus, truck.")

    voice_enabled = 1 if data.get("voice_enabled", current["voice_enabled"]) else 0
    voice_rate = float(data.get("voice_rate", current["voice_rate"]))
    voice_rate = max(0.6, min(1.5, voice_rate))
    welcome_completed = (
        1 if data.get("welcome_completed", current["welcome_completed"]) else 0
    )

    conn = get_db_connection(db_path)
    try:
        conn.execute(
            """
            UPDATE user_preferences
            SET preferred_language = ?,
                default_vehicle = ?,
                voice_enabled = ?,
                voice_rate = ?,
                welcome_completed = ?,
                updated_at = ?
            WHERE client_id = ?
            """,
            (
                lang,
                vehicle,
                voice_enabled,
                voice_rate,
                welcome_completed,
                _now_iso(),
                client_id,
            ),
        )
        conn.commit()
    finally:
        conn.close()
    return get_preferences(client_id, db_path=db_path)


def save_route_history(client_id, origin, destination, distance_km, duration_min, risk_level, risk_score, db_path=None):
    """Persist a summary of a planned route check for quick repeat access."""
    conn = get_db_connection(db_path)
    try:
        conn.execute(
            """
            INSERT INTO route_history (client_id, origin_name, destination_name, distance_km, duration_min, risk_level, risk_score, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                client_id,
                origin,
                destination,
                distance_km,
                duration_min,
                risk_level,
                risk_score,
                _now_iso(),
            ),
        )
        # Keep only latest 10 entries per client
        conn.execute(
            """
            DELETE FROM route_history
            WHERE client_id = ?
              AND id NOT IN (
                  SELECT id FROM route_history
                  WHERE client_id = ?
                  ORDER BY id DESC
                  LIMIT 10
              )
            """,
            (client_id, client_id),
        )
        conn.commit()
    finally:
        conn.close()


def get_route_history(client_id="default", limit=5, db_path=None):
    """Return recent planned routes for the given client."""
    conn = get_db_connection(db_path)
    try:
        rows = conn.execute(
            """
            SELECT id, origin_name, destination_name, distance_km, duration_min, risk_level, risk_score, created_at
            FROM route_history
            WHERE client_id = ?
            ORDER BY id DESC
            LIMIT ?
            """,
            (client_id, max(1, min(20, int(limit)))),
        ).fetchall()
        return [dict(r) for r in rows]
    finally:
        conn.close()
