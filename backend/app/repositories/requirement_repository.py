from typing import Optional

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Requirement


class RequirementRepository:
    def __init__(self, db: Session):
        self.db = db

    def list_all(self) -> list[Requirement]:
        return list(self.db.scalars(select(Requirement).order_by(Requirement.category, Requirement.code)))

    def get(self, req_id: int) -> Optional[Requirement]:
        return self.db.get(Requirement, req_id)

    def get_by_code(self, code: str) -> Optional[Requirement]:
        return self.db.scalar(select(Requirement).where(Requirement.code == code))

    def create(self, **data) -> Requirement:
        req = Requirement(**data)
        self.db.add(req)
        self.db.commit()
        self.db.refresh(req)
        return req

    def update(self, req: Requirement, **data) -> Requirement:
        for k, v in data.items():
            setattr(req, k, v)
        self.db.commit()
        self.db.refresh(req)
        return req

    def delete(self, req: Requirement) -> None:
        self.db.delete(req)
        self.db.commit()
