from collections import Counter
from datetime import timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_session
from app.models import EvaluationStatus, Role, User
from app.repositories.evaluation_repository import EvaluationRepository
from app.repositories.requirement_repository import RequirementRepository
from app.repositories.user_repository import UserRepository
from app.schemas.admin import AdminUserCreate, RequirementIn, RequirementOut, RoleUpdate, StatsOut
from app.schemas.auth import UserOut
from app.utils.deps import get_current_user, require_roles
from app.utils.security import hash_password

router = APIRouter(prefix="/admin", tags=["Admin"])
admin_only = require_roles(Role.ADMIN)


def _aware(dt):
    return dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)


@router.get("/stats", response_model=StatsOut)
def stats(db: Session = Depends(get_session), _: User = Depends(admin_only)):
    ev_repo, user_repo = EvaluationRepository(db), UserRepository(db)
    evaluations = ev_repo.list_all()
    total = len(evaluations)

    scores = []
    for ev in evaluations:
        analysis = ev_repo.latest_completed_analysis(ev)
        if analysis and analysis.score is not None:
            scores.append(analysis.score)

    validated = [e for e in evaluations if e.status == EvaluationStatus.VALIDATED.value]
    hours = [(_aware(e.updated_at) - _aware(e.created_at)).total_seconds() / 3600 for e in validated]

    recent = sorted(evaluations, key=lambda e: _aware(e.updated_at), reverse=True)[:5]
    top = Counter(e.company_name for e in evaluations).most_common(5)

    return StatsOut(
        total_evaluations=total,
        total_users=user_repo.count(),
        average_score=round(sum(scores) / len(scores), 1) if scores else 0.0,
        validation_rate=round(len(validated) * 100 / total, 1) if total else 0.0,
        avg_processing_hours=round(sum(hours) / len(hours), 1) if hours else 0.0,
        users_by_role=user_repo.count_by_role(),
        evaluations_by_status=ev_repo.count_by_status(),
        recent_activity=[{"evaluation_id": e.id, "company_name": e.company_name, "status": e.status,
                          "at": _aware(e.updated_at).isoformat()} for e in recent],
        top_companies=[{"company_name": name, "count": n} for name, n in top],
    )


@router.get("/users", response_model=list[UserOut])
def list_users(db: Session = Depends(get_session), _: User = Depends(admin_only)):
    return UserRepository(db).list_all()


@router.post("/users", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def create_user(body: AdminUserCreate, db: Session = Depends(get_session), _: User = Depends(admin_only)):
    repo = UserRepository(db)
    if repo.get_by_email(body.email):
        raise HTTPException(status.HTTP_409_CONFLICT, "Un compte existe déjà avec cet email")
    return repo.create(full_name=body.full_name, email=body.email.lower(), role=body.role,
                       company_name=body.company_name, hashed_password=hash_password(body.password))


@router.patch("/users/{user_id}", response_model=UserOut, summary="Changer le rôle / activer-désactiver un compte")
def update_user(user_id: int, body: RoleUpdate, db: Session = Depends(get_session),
                admin: User = Depends(admin_only)):
    user = UserRepository(db).get(user_id)
    if user is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Utilisateur introuvable")
    if user.id == admin.id and (body.role not in (None, Role.ADMIN.value) or body.is_active is False):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Vous ne pouvez pas retirer vos propres droits")
    if body.role is not None:
        user.role = body.role
    if body.is_active is not None:
        user.is_active = body.is_active
    db.commit()
    db.refresh(user)
    return user


# --- Référentiel ISO (lecture : tout utilisateur connecté ; écriture : admin) ---
@router.get("/referential", response_model=list[RequirementOut])
def referential(db: Session = Depends(get_session), _: User = Depends(get_current_user)):
    return RequirementRepository(db).list_all()


@router.post("/referential", response_model=RequirementOut, status_code=status.HTTP_201_CREATED)
def add_requirement(body: RequirementIn, db: Session = Depends(get_session), _: User = Depends(admin_only)):
    repo = RequirementRepository(db)
    if repo.get_by_code(body.code):
        raise HTTPException(status.HTTP_409_CONFLICT, "Ce code d'exigence existe déjà")
    return repo.create(**body.model_dump())


@router.put("/referential/{req_id}", response_model=RequirementOut)
def edit_requirement(req_id: int, body: RequirementIn, db: Session = Depends(get_session),
                     _: User = Depends(admin_only)):
    repo = RequirementRepository(db)
    req = repo.get(req_id)
    if req is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Exigence introuvable")
    other = repo.get_by_code(body.code)
    if other and other.id != req.id:
        raise HTTPException(status.HTTP_409_CONFLICT, "Ce code d'exigence existe déjà")
    return repo.update(req, **body.model_dump())


@router.delete("/referential/{req_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_requirement(req_id: int, db: Session = Depends(get_session), _: User = Depends(admin_only)):
    repo = RequirementRepository(db)
    req = repo.get(req_id)
    if req is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Exigence introuvable")
    repo.delete(req)
