from sqlalchemy.orm import Session

from app.config import get_settings
from app.models import Requirement, Role, User
from app.utils.security import hash_password

REQUIREMENTS = [
    ("5.2", "Politique de sécurité de l'information", "La direction établit et approuve une politique de sécurité de l'information.", "Gouvernance"),
    ("6.1.2", "Appréciation des risques", "Processus défini d'identification, d'analyse et d'évaluation des risques (registre des risques).", "Gouvernance"),
    ("6.1.3", "Traitement des risques", "Plan de traitement des risques et déclaration d'applicabilité (SoA).", "Gouvernance"),
    ("A.5.1", "Politiques de sécurité de l'information", "Politiques approuvées, publiées et revues à intervalles planifiés.", "Gouvernance"),
    ("A.5.2", "Fonctions et responsabilités", "Rôles et responsabilités de sécurité définis et attribués.", "Gouvernance"),
    ("A.5.24", "Gestion des incidents : planification", "Procédure de déclaration et de traitement des incidents de sécurité.", "Gouvernance"),
    ("A.6.1", "Sélection des candidats", "Vérifications préalables à l'embauche selon la réglementation et les risques.", "RH"),
    ("A.6.2", "Conditions d'embauche", "Les contrats précisent les responsabilités de sécurité du personnel.", "RH"),
    ("A.6.3", "Sensibilisation et formation", "Programme de sensibilisation et de formation à la sécurité.", "RH"),
    ("A.5.9", "Inventaire des actifs", "Inventaire tenu à jour des informations et actifs associés.", "Actifs"),
    ("A.5.10", "Utilisation correcte des actifs", "Règles d'utilisation acceptable des actifs (charte informatique).", "Actifs"),
    ("A.5.15", "Contrôle d'accès", "Politique et règles de contrôle d'accès physique et logique.", "Technique"),
    ("A.8.5", "Authentification sécurisée", "Mécanismes d'authentification adaptés au niveau de risque.", "Technique"),
    ("A.8.13", "Sauvegarde des informations", "Politique de sauvegarde et procédure de restauration testée.", "Technique"),
    ("A.8.15", "Journalisation", "Journaux d'événements produits, protégés et analysés.", "Technique"),
]

DEMO_USERS = [
    ("Entreprise Test", "company@test.com", Role.COMPANY, "Entreprise Test SARL"),
    ("Évaluateur Test", "evaluator@test.com", Role.EVALUATOR, None),
    ("Admin Test", "admin@test.com", Role.ADMIN, None),
]


def seed(db: Session) -> None:
    if db.query(Requirement).count() == 0:
        db.add_all(Requirement(code=c, title=t, description=d, category=cat) for c, t, d, cat in REQUIREMENTS)
        db.commit()
    if get_settings().seed_demo and db.query(User).count() == 0:
        for name, email, role, company in DEMO_USERS:
            db.add(User(full_name=name, email=email, role=role.value, company_name=company,
                        hashed_password=hash_password("123456")))
        db.commit()
