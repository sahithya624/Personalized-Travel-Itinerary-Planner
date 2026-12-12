"""Local user activity history."""

import json
import uuid
from datetime import datetime, timezone
from typing import Optional, Dict, Any

from app.db.database import get_db


class HistoryService:
    def __init__(self):
        self.db = get_db()

    async def log_action(
        self,
        user_id: str,
        action: str,
        entity_type: Optional[str] = None,
        entity_id: Optional[str] = None,
        details: Optional[Dict[str, Any]] = None,
    ):
        if user_id == "demo-user":
            return
        self.db.execute(
            "INSERT INTO history (id, user_id, action, entity_type, entity_id, details, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
            (str(uuid.uuid4()), user_id, action, entity_type, entity_id, json.dumps(details or {}), datetime.now(timezone.utc).isoformat()),
        )

    async def get_user_history(self, user_id: str):
        if user_id == "demo-user":
            return []
        rows = self.db.fetch_all(
            "SELECT * FROM history WHERE user_id = ? ORDER BY created_at DESC", (user_id,)
        )
        for row in rows:
            row["details"] = json.loads(row["details"] or "{}")
        return rows


def get_history_service() -> HistoryService:
    return HistoryService()
