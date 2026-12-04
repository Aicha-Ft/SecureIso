"""Transforme les modèles en réponses API. Point unique à modifier si le frontend change de format."""
from typing import Optional

from sqlalchemy.orm import Session

from app.models import Evaluation, EvaluationStatus, Role, User
from app.repositories.evaluation_repository import EvaluationRepository
from app.repositories.requirement_repository import RequirementRepository
from app.schemas.evaluation import (AnalysisOut, EvaluationOut, EvaluationSummary, EvidenceOut, FileOut,
                                    GapOut, ReportOut)

VALID_GAP_STATUS = {"covered", "partial", "missing"}


def can_see_report(ev: Evaluation, user: User) -> bool:
    """Validation humaine obligatoire : l'entreprise ne voit le rapport qu'une fois validé."""
    if user.role == Role.COMPANY.value:
        return ev.status == EvaluationStatus.VALIDATED.value
    return True


def build_report(db: Session, ev: Evaluation) -> Optional[ReportOut]:
    analysis = EvaluationRepository(db).latest_completed_analysis(ev)
    if analysis is None:
        return None
    titles = {r.code: r.title for r in RequirementRepository(db).list_all()}
    filenames = {f.id: f.filename for f in ev.files}

    gaps: list[GapOut] = []
    recos: list[str] = []
    for item in analysis.items or []:
        code = item.get("requirement_code", "?")
        status = item.get("status") if item.get("status") in VALID_GAP_STATUS else "missing"
        evidence = [EvidenceOut(document_id=e.get("document_id", 0), filename=filenames.get(e.get("document_id")),
                                page=e.get("page", 1), excerpt=e.get("excerpt", ""))
                    for e in item.get("evidence", [])]
        reco = item.get("recommendation")
        if reco and reco not in recos:
            recos.append(reco)
        gaps.append(GapOut(requirement_code=code, requirement_title=titles.get(code, code), status=status,
                           evidence=evidence, gap=item.get("gap"), recommendation=reco))
    return ReportOut(score=analysis.score or 0, summary=analysis.summary or "", gaps=gaps,
                     recommendations=recos, generated_at=analysis.finished_at)


def to_summary(ev: Evaluation) -> EvaluationSummary:
    return EvaluationSummary(id=ev.id, owner_id=ev.owner_id, company_name=ev.company_name, sector=ev.sector,
                             contact_email=ev.contact_email, status=ev.status, files_count=len(ev.files),
                             created_at=ev.created_at, updated_at=ev.updated_at)


def to_detail(db: Session, ev: Evaluation, user: User) -> EvaluationOut:
    latest = EvaluationRepository(db).latest_analysis(ev)
    return EvaluationOut(
        **to_summary(ev).model_dump(),
        description=ev.description, review_note=ev.review_note,
        files=[FileOut.model_validate(f) for f in ev.files],
        analysis=AnalysisOut.model_validate(latest) if latest else None,
        report=build_report(db, ev) if can_see_report(ev, user) else None,
    )
