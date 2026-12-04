from typing import Optional

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import Analysis, Document, Evaluation, EvaluationStatus, Role, User


class EvaluationRepository:
    def __init__(self, db: Session):
        self.db = db

    def get(self, evaluation_id: int) -> Optional[Evaluation]:
        return self.db.get(Evaluation, evaluation_id)

    def get_for_user(self, evaluation_id: int, user: User) -> Optional[Evaluation]:
        """Une entreprise ne voit que ses demandes ; évaluateur/admin voient tout."""
        ev = self.get(evaluation_id)
        if ev is None:
            return None
        if user.role == Role.COMPANY.value and ev.owner_id != user.id:
            return None
        return ev

    def list_for_user(self, user: User, status: Optional[str] = None) -> list[Evaluation]:
        stmt = select(Evaluation).order_by(Evaluation.created_at.desc(), Evaluation.id.desc())
        if user.role == Role.COMPANY.value:
            stmt = stmt.where(Evaluation.owner_id == user.id)
        if status:
            stmt = stmt.where(Evaluation.status == status)
        return list(self.db.scalars(stmt))

    def list_all(self) -> list[Evaluation]:
        return list(self.db.scalars(select(Evaluation)))

    def create(self, owner_id: int, **data) -> Evaluation:
        ev = Evaluation(owner_id=owner_id, status=EvaluationStatus.PENDING.value, **data)
        self.db.add(ev)
        self.db.commit()
        self.db.refresh(ev)
        return ev

    def add_document(self, evaluation_id: int, filename: str, stored_path: str, size: int) -> Document:
        doc = Document(evaluation_id=evaluation_id, filename=filename, stored_path=stored_path, size_bytes=size)
        self.db.add(doc)
        self.db.commit()
        self.db.refresh(doc)
        return doc

    def set_status(self, ev: Evaluation, status: EvaluationStatus, note: Optional[str] = None) -> Evaluation:
        ev.status = status.value
        if note is not None:
            ev.review_note = note
        self.db.add(ev)
        self.db.commit()
        self.db.refresh(ev)
        return ev

    def create_analysis(self, evaluation_id: int) -> Analysis:
        analysis = Analysis(evaluation_id=evaluation_id, progress=0, current_step="En file d'attente")
        self.db.add(analysis)
        self.db.commit()
        self.db.refresh(analysis)
        return analysis

    def latest_analysis(self, ev: Evaluation) -> Optional[Analysis]:
        return ev.analyses[-1] if ev.analyses else None

    def latest_completed_analysis(self, ev: Evaluation) -> Optional[Analysis]:
        done = [a for a in ev.analyses if a.status == "completed"]
        return done[-1] if done else None

    def count_by_status(self) -> dict[str, int]:
        rows = self.db.execute(select(Evaluation.status, func.count()).group_by(Evaluation.status)).all()
        return {s: n for s, n in rows}
