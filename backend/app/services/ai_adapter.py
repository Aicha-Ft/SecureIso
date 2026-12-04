"""Pont entre le backend et le moteur IA de Saif (dossier ai/ à la racine du dépôt).

Contrat : ai.services.analyzer.analyze_documents(documents, requirements, on_progress) -> AnalysisResult
Si le module est absent ou USE_MOCK_AI=true, l'analyse simulée est utilisée.
"""
import sys
from pathlib import Path
from typing import Callable, Optional

from app.config import get_settings
from app.services import mock_ai

REPO_ROOT = Path(__file__).resolve().parents[3]  # backend/app/services -> racine du dépôt


def _load_real():
    if str(REPO_ROOT) not in sys.path:
        sys.path.append(str(REPO_ROOT))
    try:
        from ai.schemas.analysis import DocumentInput, RequirementInput
        from ai.services.analyzer import analyze_documents
        return analyze_documents, DocumentInput, RequirementInput
    except ImportError:
        return None


def run_ai_analysis(documents: list[dict], requirements: list[dict],
                    on_progress: Optional[Callable[[str, int], None]] = None) -> dict:
    settings = get_settings()
    real = None if settings.use_mock_ai else _load_real()
    if real is None:
        return mock_ai.analyze_documents(documents, requirements, on_progress, delay=settings.mock_ai_delay)

    analyze, DocumentInput, RequirementInput = real
    result = analyze([DocumentInput(**d) for d in documents],
                     [RequirementInput(**r) for r in requirements], on_progress)
    return result.model_dump() if hasattr(result, "model_dump") else dict(result)
