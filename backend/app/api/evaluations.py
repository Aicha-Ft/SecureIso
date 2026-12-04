import re
from typing import Optional

from fastapi import (APIRouter, BackgroundTasks, Depends, File, Form, HTTPException, Query, UploadFile, status)
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.database import get_session
from app.models import Evaluation, EvaluationStatus, Role, User
from app.repositories.evaluation_repository import EvaluationRepository
from app.schemas.evaluation import (ActionResponse, CommentBody, EvaluationOut, EvaluationSummary,
                                    RequestMoreBody)
from app.services import storage
from app.services.serializers import to_detail, to_summary
from app.tasks.analysis_task import run_analysis_job
from app.utils.deps import get_current_user, require_roles

router = APIRouter(prefix="/evaluations", tags=["Évaluations"])
S = EvaluationStatus
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
reviewer = require_roles(Role.EVALUATOR, Role.ADMIN)


def _get_or_404(db: Session, evaluation_id: int, user: User) -> Evaluation:
    ev = EvaluationRepository(db).get_for_user(evaluation_id, user)
    if ev is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Demande introuvable")
    return ev


def _require_status(ev: Evaluation, allowed: set[EvaluationStatus], action: str) -> None:
    if ev.status not in {s.value for s in allowed}:
        raise HTTPException(status.HTTP_409_CONFLICT,
                            f"Action « {action} » impossible : la demande est « {ev.status} »")


@router.get("", response_model=list[EvaluationSummary])
def list_evaluations(status_filter: Optional[EvaluationStatus] = Query(default=None, alias="status"),
                     db: Session = Depends(get_session), user: User = Depends(get_current_user)):
    items = EvaluationRepository(db).list_for_user(user, status_filter.value if status_filter else None)
    return [to_summary(e) for e in items]


@router.post("", response_model=EvaluationOut, status_code=status.HTTP_201_CREATED)
def create_evaluation(company_name: str = Form(..., min_length=2), sector: str = Form(..., min_length=2),
                      contact_email: str = Form(...), description: str = Form(""),
                      files: list[UploadFile] = File(default=[]),
                      db: Session = Depends(get_session), user: User = Depends(require_roles(Role.COMPANY))):
    if not EMAIL_RE.match(contact_email):
        raise HTTPException(422, "Email de contact invalide")
    # Valider tous les PDF avant d'écrire quoi que ce soit.
    payloads = [(storage.display_name(f), storage.validate_pdf(f)) for f in files]

    repo = EvaluationRepository(db)
    ev = repo.create(owner_id=user.id, company_name=company_name.strip(), sector=sector.strip(),
                     contact_email=contact_email.strip(), description=description.strip())
    for name, data in payloads:
        path, size = storage.save_pdf(ev.id, data)
        repo.add_document(ev.id, name, path, size)
    db.refresh(ev)
    return to_detail(db, ev, user)


@router.get("/{evaluation_id}", response_model=EvaluationOut)
def get_evaluation(evaluation_id: int, db: Session = Depends(get_session), user: User = Depends(get_current_user)):
    return to_detail(db, _get_or_404(db, evaluation_id, user), user)


@router.post("/{evaluation_id}/files", response_model=EvaluationOut, summary="Ajouter des compléments (entreprise)")
def add_files(evaluation_id: int, files: list[UploadFile] = File(...),
              db: Session = Depends(get_session), user: User = Depends(require_roles(Role.COMPANY))):
    ev = _get_or_404(db, evaluation_id, user)
    _require_status(ev, {S.PENDING, S.NEEDS_MORE_INFO}, "ajouter des fichiers")
    payloads = [(storage.display_name(f), storage.validate_pdf(f)) for f in files]
    repo = EvaluationRepository(db)
    for name, data in payloads:
        path, size = storage.save_pdf(ev.id, data)
        repo.add_document(ev.id, name, path, size)
    db.refresh(ev)
    if ev.status == S.NEEDS_MORE_INFO.value:  # le cycle reprend
        repo.set_status(ev, S.PENDING)
    return to_detail(db, ev, user)


@router.get("/{evaluation_id}/files/{file_id}/download", summary="Télécharger un PDF (accès contrôlé)")
def download_file(evaluation_id: int, file_id: int, db: Session = Depends(get_session),
                  user: User = Depends(get_current_user)):
    ev = _get_or_404(db, evaluation_id, user)
    doc = next((f for f in ev.files if f.id == file_id), None)
    path = storage.absolute_path(doc.stored_path) if doc else None
    if doc is None or not path.exists():
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Fichier introuvable")
    return FileResponse(path, media_type="application/pdf", filename=doc.filename)


@router.post("/{evaluation_id}/analyze", response_model=ActionResponse, status_code=status.HTTP_202_ACCEPTED)
def analyze(evaluation_id: int, background: BackgroundTasks, db: Session = Depends(get_session),
            user: User = Depends(reviewer)):
    ev = _get_or_404(db, evaluation_id, user)
    _require_status(ev, {S.PENDING, S.NEEDS_MORE_INFO, S.ANALYZED, S.FAILED}, "lancer l'analyse")
    repo = EvaluationRepository(db)
    analysis = repo.create_analysis(ev.id)
    repo.set_status(ev, S.IN_PROGRESS)
    background.add_task(run_analysis_job, analysis.id)
    return ActionResponse(message="Analyse lancée", status=S.IN_PROGRESS.value, analysis_id=analysis.id)


@router.post("/{evaluation_id}/validate", response_model=ActionResponse)
def validate(evaluation_id: int, body: CommentBody = CommentBody(), db: Session = Depends(get_session),
             user: User = Depends(reviewer)):
    ev = _get_or_404(db, evaluation_id, user)
    _require_status(ev, {S.ANALYZED}, "valider")
    EvaluationRepository(db).set_status(ev, S.VALIDATED, note=body.comment)
    return ActionResponse(message="Dossier validé : le rapport est visible par l'entreprise", status=S.VALIDATED.value)


@router.post("/{evaluation_id}/request-more", response_model=ActionResponse)
def request_more(evaluation_id: int, body: RequestMoreBody, db: Session = Depends(get_session),
                 user: User = Depends(reviewer)):
    ev = _get_or_404(db, evaluation_id, user)
    _require_status(ev, {S.PENDING, S.ANALYZED}, "demander des compléments")
    EvaluationRepository(db).set_status(ev, S.NEEDS_MORE_INFO, note=body.message)
    return ActionResponse(message="Compléments demandés à l'entreprise", status=S.NEEDS_MORE_INFO.value)


@router.post("/{evaluation_id}/reject", response_model=ActionResponse)
def reject(evaluation_id: int, body: CommentBody = CommentBody(), db: Session = Depends(get_session),
           user: User = Depends(reviewer)):
    ev = _get_or_404(db, evaluation_id, user)
    _require_status(ev, {S.PENDING, S.ANALYZED}, "refuser")
    EvaluationRepository(db).set_status(ev, S.REJECTED, note=body.comment)
    return ActionResponse(message="Dossier refusé", status=S.REJECTED.value)
