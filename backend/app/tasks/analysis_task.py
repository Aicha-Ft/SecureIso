"""Tâche de fond : appelle le moteur IA, enregistre le résultat. Utilise sa propre session."""
from datetime import datetime, timezone

from app.database import SessionLocal
from app.models import Analysis, AnalysisStatus, Evaluation, EvaluationStatus
from app.repositories.requirement_repository import RequirementRepository
from app.services import storage
from app.services.ai_adapter import run_ai_analysis


def run_analysis_job(analysis_id: int) -> None:
    db = SessionLocal()
    try:
        analysis = db.get(Analysis, analysis_id)
        if analysis is None:
            return
        ev = db.get(Evaluation, analysis.evaluation_id)

        documents = [{"id": f.id, "filename": f.filename, "path": str(storage.absolute_path(f.stored_path))}
                     for f in ev.files]
        requirements = [{"code": r.code, "title": r.title, "description": r.description}
                        for r in RequirementRepository(db).list_all()]

        def on_progress(step: str, percent: int) -> None:
            analysis.current_step, analysis.progress = step, max(0, min(99, percent))
            db.commit()

        result = run_ai_analysis(documents, requirements, on_progress)

        analysis.score = int(result["score"])
        analysis.summary = result["summary"]
        analysis.items = result["items"]
        analysis.status = AnalysisStatus.COMPLETED.value
        analysis.progress, analysis.current_step = 100, "Analyse terminée"
        analysis.finished_at = datetime.now(timezone.utc)
        ev.status = EvaluationStatus.ANALYZED.value  # en attente de validation humaine
        db.commit()
    except Exception as exc:  # erreur d'extraction, de LLM, de format...
        db.rollback()
        analysis = db.get(Analysis, analysis_id)
        if analysis is not None:
            analysis.status = AnalysisStatus.FAILED.value
            analysis.error = str(exc)[:1000]
            analysis.finished_at = datetime.now(timezone.utc)
            ev = db.get(Evaluation, analysis.evaluation_id)
            if ev is not None:
                ev.status = EvaluationStatus.FAILED.value
            db.commit()
    finally:
        db.close()
