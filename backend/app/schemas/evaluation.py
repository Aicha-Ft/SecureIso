from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


class FileOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    filename: str
    size_bytes: int
    uploaded_at: datetime


class AnalysisOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    status: str            # running | completed | failed
    progress: int          # 0-100
    current_step: Optional[str] = None
    error: Optional[str] = None
    started_at: datetime
    finished_at: Optional[datetime] = None


class EvidenceOut(BaseModel):
    document_id: int
    filename: Optional[str] = None
    page: int
    excerpt: str = ""


class GapOut(BaseModel):
    requirement_code: str
    requirement_title: str
    status: str            # covered | partial | missing
    evidence: list[EvidenceOut] = []
    gap: Optional[str] = None
    recommendation: Optional[str] = None


class ReportOut(BaseModel):
    score: int
    summary: str
    gaps: list[GapOut]
    recommendations: list[str]
    generated_at: Optional[datetime] = None
    disclaimer: str = "Pré-évaluation documentaire indicative : ne constitue pas une certification ISO officielle."


class EvaluationSummary(BaseModel):
    id: int
    owner_id: int
    company_name: str
    sector: str
    contact_email: str
    status: str
    files_count: int
    created_at: datetime
    updated_at: datetime


class EvaluationOut(EvaluationSummary):
    description: str
    review_note: Optional[str] = None
    files: list[FileOut]
    analysis: Optional[AnalysisOut] = None   # dernière analyse (progression pour le polling)
    report: Optional[ReportOut] = None       # présent seulement si l'utilisateur a le droit de le voir


class CommentBody(BaseModel):
    comment: Optional[str] = Field(default=None, max_length=2000)


class RequestMoreBody(BaseModel):
    message: str = Field(min_length=3, max_length=2000)


class ActionResponse(BaseModel):
    message: str
    status: str
    analysis_id: Optional[int] = None
