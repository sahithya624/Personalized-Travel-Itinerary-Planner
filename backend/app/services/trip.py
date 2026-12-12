"""Trip and itinerary services backed by local SQLite."""

import json
import logging
import uuid
from datetime import datetime, timezone
from typing import Optional, List

from app.db.database import get_db
from app.schemas import CreateTripRequest, TripResponse, ItineraryResponse, DayItinerary
from app.utils.errors import NotFoundError, ValidationError

logger = logging.getLogger(__name__)


def _trip_from_row(row: dict) -> TripResponse:
    row["preferences"] = json.loads(row["preferences"])
    return TripResponse(**row)


def _itinerary_from_row(row: dict) -> ItineraryResponse:
    row["itinerary_days"] = json.loads(row["itinerary_days"])
    return ItineraryResponse(**row)


class TripService:
    def __init__(self):
        self.db = get_db()

    async def create_trip(self, user_id: str, request: CreateTripRequest) -> TripResponse:
        """Save a trip for the current user."""
        try:
            start = datetime.strptime(request.start_date, "%Y-%m-%d").date()
            end = datetime.strptime(request.end_date, "%Y-%m-%d").date()
        except ValueError as exc:
            raise ValidationError("Trip dates must use YYYY-MM-DD format") from exc
        if end < start:
            raise ValidationError("The end date must be on or after the start date")
        if not request.destination.strip():
            raise ValidationError("Destination is required")
        if not self.db.fetch_one("SELECT id FROM users WHERE id = ?", (user_id,)):
            raise ValidationError("Create an account before saving a trip")

        trip_id = str(uuid.uuid4())
        now = datetime.now(timezone.utc).isoformat()
        preferences = request.preferences.model_dump(mode="json")
        self.db.execute(
            "INSERT INTO trips (id, user_id, destination, start_date, end_date, preferences, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            (trip_id, user_id, request.destination.strip(), start.isoformat(), end.isoformat(), json.dumps(preferences), now, now),
        )
        return TripResponse(
            id=trip_id,
            user_id=user_id,
            destination=request.destination.strip(),
            start_date=start.isoformat(),
            end_date=end.isoformat(),
            preferences=preferences,
            created_at=now,
            updated_at=now,
        )

    async def get_trip(self, trip_id: str, user_id: str) -> TripResponse:
        row = self.db.fetch_one(
            "SELECT * FROM trips WHERE id = ? AND user_id = ?", (trip_id, user_id)
        )
        if not row:
            raise NotFoundError("Trip")
        return _trip_from_row(row)

    async def get_user_trips(self, user_id: str) -> List[TripResponse]:
        rows = self.db.fetch_all(
            "SELECT * FROM trips WHERE user_id = ? ORDER BY created_at DESC", (user_id,)
        )
        return [_trip_from_row(row) for row in rows]

    async def delete_trip(self, trip_id: str, user_id: str) -> bool:
        return self.db.execute(
            "DELETE FROM trips WHERE id = ? AND user_id = ?", (trip_id, user_id)
        ) > 0


class ItineraryService:
    def __init__(self):
        self.db = get_db()

    async def save_itinerary(
        self,
        trip_id: str,
        destination: str,
        duration_days: int,
        total_cost: float,
        days: List[DayItinerary],
        notes: Optional[str] = None,
    ) -> ItineraryResponse:
        trip = self.db.fetch_one("SELECT user_id FROM trips WHERE id = ?", (trip_id,))
        if not trip:
            raise NotFoundError("Trip")

        now = datetime.now(timezone.utc).isoformat()
        itinerary_id = str(uuid.uuid4())
        serialized_days = [day.model_dump(mode="json") for day in days]
        self.db.execute("DELETE FROM saved_places WHERE trip_id = ?", (trip_id,))
        self.db.execute(
            "INSERT INTO itineraries (id, trip_id, destination, duration_days, total_estimated_cost, itinerary_days, notes, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) "
            "ON CONFLICT(trip_id) DO UPDATE SET id=excluded.id, destination=excluded.destination, duration_days=excluded.duration_days, total_estimated_cost=excluded.total_estimated_cost, itinerary_days=excluded.itinerary_days, notes=excluded.notes, updated_at=excluded.updated_at",
            (itinerary_id, trip_id, destination, duration_days, total_cost, json.dumps(serialized_days), notes, now, now),
        )
        saved = self.db.fetch_one("SELECT * FROM itineraries WHERE trip_id = ?", (trip_id,))

        for day in days:
            for activity_type in ("morning", "afternoon", "evening"):
                activity = getattr(day, activity_type).strip()
                if not activity:
                    continue
                self.db.execute(
                    "INSERT INTO saved_places (id, trip_id, user_id, name, description, location_type, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
                    (str(uuid.uuid4()), trip_id, trip["user_id"], activity.split(" - ")[0].strip(), activity, activity_type, now),
                )
        return _itinerary_from_row(saved)

    async def get_trip_itinerary(self, trip_id: str) -> Optional[ItineraryResponse]:
        row = self.db.fetch_one("SELECT * FROM itineraries WHERE trip_id = ?", (trip_id,))
        return _itinerary_from_row(row) if row else None

    async def get_user_saved_places(self, user_id: str):
        return self.db.fetch_all(
            "SELECT * FROM saved_places WHERE user_id = ? ORDER BY created_at DESC", (user_id,)
        )


def get_trip_service() -> TripService:
    return TripService()


def get_itinerary_service() -> ItineraryService:
    return ItineraryService()
