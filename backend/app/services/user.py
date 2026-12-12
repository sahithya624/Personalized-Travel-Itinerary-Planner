"""User registration and authentication services."""

import json
import logging
import uuid
from datetime import datetime, timedelta, timezone

from app.db.database import get_db
from app.schemas import UserRegisterRequest, UserLoginRequest, UserResponse, TokenResponse
from app.utils.auth import hash_password, verify_password, create_access_token
from app.utils.errors import AuthenticationError, ValidationError, NotFoundError

logger = logging.getLogger(__name__)


class UserService:
    def __init__(self):
        self.db = get_db()

    async def register_user(self, request: UserRegisterRequest) -> UserResponse:
        """Create a user and initialize local preferences."""
        email = str(request.email).strip().lower()
        if self.db.fetch_one("SELECT id FROM users WHERE email = ?", (email,)):
            raise ValidationError("User with this email already exists")

        user_id = str(uuid.uuid4())
        now = datetime.now(timezone.utc).isoformat()
        try:
            self.db.execute(
                "INSERT INTO users (id, email, name, password_hash, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)",
                (user_id, email, request.name.strip(), hash_password(request.password), now, now),
            )
            self.db.execute(
                "INSERT INTO preferences (id, user_id, theme, currency, settings, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
                (str(uuid.uuid4()), user_id, "light", "INR", json.dumps({"notifications": True}), now, now),
            )
        except Exception:
            logger.exception("Failed to register local user")
            raise

        return UserResponse(id=user_id, email=email, name=request.name.strip(), created_at=now)

    async def login_user(self, request: UserLoginRequest) -> TokenResponse:
        user = self.db.fetch_one(
            "SELECT * FROM users WHERE email = ? COLLATE NOCASE",
            (str(request.email).strip(),),
        )
        if not user or not verify_password(request.password, user["password_hash"]):
            raise AuthenticationError("Invalid email or password")

        token = create_access_token(
            data={"sub": user["id"], "email": user["email"]},
            expires_delta=timedelta(hours=24),
        )
        return TokenResponse(access_token=token, token_type="bearer", user_id=user["id"])

    async def get_user(self, user_id: str) -> UserResponse:
        user = self.db.fetch_one(
            "SELECT id, email, name, created_at FROM users WHERE id = ?", (user_id,)
        )
        if not user:
            raise NotFoundError("User")
        return UserResponse(**user)


def get_user_service() -> UserService:
    return UserService()
