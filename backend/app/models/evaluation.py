from datetime import datetime
from typing import Optional

from sqlalchemy import JSON, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base
from app.models.enums import AnalysisStatus, EvaluationStatus
from app.models.user import utcnow


class Evaluation(Base):
    """Demande de pré-évaluation déposée par une entreprise."""

    __tablename__ = "evaluations"

    id: Mapped[int] = mapped_column(primary_key=True)
    owner_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    company_name: Mapped[str] = mapped_column(String(160))
    sector: Mapped[str] = mapped_column(String(120))
    contact_email: Mapped[str] = mapped_column(String(255))
    description: Mapped[str] = mapped_column(Text, default="")
    status: Mapped[str] = mapped_column(String(20), default=EvaluationStatus.PENDING.value, index=True)
    review_note: Mapped[Optional[str]] = mapped_column(Text, nullable=True)  # message de l'évaluateur
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)

    owner = relationship("User", back_populates="evaluations")
    files = relationship("Document", back_populates="evaluation", cascade="all, delete-orphan", order_by="Document.id")
    analyses = relationship("Analysis", back_populates="evaluation", cascade="all, delete-orphan", order_by="Analysis.id")


class Document(Base):
    """Fichier PDF importé (stockage privé)."""

    __tablename__ = "documents"

    id: Mapped[int] = mapped_column(primary_key=True)
    evaluation_id: Mapped[int] = mapped_column(ForeignKey("evaluations.id"), index=True)
    filename: Mapped[str] = mapped_column(String(255))
    stored_path: Mapped[str] = mapped_column(String(500))  # relatif à STORAGE_DIR
    size_bytes: Mapped[int] = mapped_column(Integer, default=0)
    uploaded_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)

    evaluation = relationship("Evaluation", back_populates="files")


class Analysis(Base):
    """Une exécution de l'IA (une demande peut en avoir plusieurs)."""

    __tablename__ = "analyses"

    id: Mapped[int] = mapped_column(primary_key=True)
    evaluation_id: Mapped[int] = mapped_column(ForeignKey("evaluations.id"), index=True)
    status: Mapped[str] = mapped_column(String(20), default=AnalysisStatus.RUNNING.value)
    progress: Mapped[int] = mapped_column(Integer, default=0)
    current_step: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)
    score: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    summary: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    items: Mapped[list] = mapped_column(JSON, default=list)  # résultats par exigence (voir contrat IA)
    error: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    started_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    finished_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)

    evaluation = relationship("Evaluation", back_populates="analyses")
