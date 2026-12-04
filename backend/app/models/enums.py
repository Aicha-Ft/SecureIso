from enum import Enum


class Role(str, Enum):
    COMPANY = "company"
    EVALUATOR = "evaluator"
    ADMIN = "admin"


class EvaluationStatus(str, Enum):
    PENDING = "pending"                  # déposée, en attente
    IN_PROGRESS = "in_progress"          # analyse IA en cours
    ANALYZED = "analyzed"                # IA terminée, validation humaine requise
    NEEDS_MORE_INFO = "needs_more_info"  # compléments demandés à l'entreprise
    VALIDATED = "validated"              # validée : rapport visible par l'entreprise
    REJECTED = "rejected"
    FAILED = "failed"                    # erreur pendant l'analyse


class AnalysisStatus(str, Enum):
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"
