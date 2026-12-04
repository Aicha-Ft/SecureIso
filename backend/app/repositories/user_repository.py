from typing import Optional

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import User


class UserRepository:
    def __init__(self, db: Session):
        self.db = db

    def get(self, user_id: int) -> Optional[User]:
        return self.db.get(User, user_id)

    def get_by_email(self, email: str) -> Optional[User]:
        return self.db.scalar(select(User).where(func.lower(User.email) == email.lower()))

    def list_all(self) -> list[User]:
        return list(self.db.scalars(select(User).order_by(User.id)))

    def create(self, **data) -> User:
        user = User(**data)
        self.db.add(user)
        self.db.commit()
        self.db.refresh(user)
        return user

    def count_by_role(self) -> dict[str, int]:
        rows = self.db.execute(select(User.role, func.count()).group_by(User.role)).all()
        return {role: n for role, n in rows}

    def count(self) -> int:
        return self.db.scalar(select(func.count()).select_from(User)) or 0
