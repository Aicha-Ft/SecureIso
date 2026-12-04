"""Analyse simulée, utilisée tant que le moteur IA de Saif n'est pas branché (USE_MOCK_AI=true)."""
import time
import zlib
from typing import Callable, Optional

STEPS = [
    ("Extraction du texte des PDF...", 20),
    ("Analyse sémantique des documents...", 45),
    ("Comparaison avec les exigences ISO 27001...", 70),
    ("Détection des écarts...", 85),
    ("Génération des recommandations...", 95),
]

RECO = {
    "partial": "Compléter et formaliser la documentation existante pour couvrir entièrement cette exigence.",
    "missing": "Rédiger et approuver un document couvrant cette exigence (politique, procédure ou registre).",
}


def analyze_documents(documents: list[dict], requirements: list[dict],
                      on_progress: Optional[Callable[[str, int], None]] = None, delay: float = 1.5) -> dict:
    for step, pct in STEPS:
        if on_progress:
            on_progress(step, pct)
        if delay:
            time.sleep(delay)

    items = []
    for req in requirements:
        bucket = zlib.crc32(req["code"].encode()) % 3 if documents else 2
        status = ["covered", "partial", "missing"][bucket]
        evidence = []
        if status != "missing" and documents:
            doc = documents[zlib.crc32(req["code"].encode()) % len(documents)]
            evidence.append({"document_id": doc["id"], "page": 1 + zlib.crc32(req["code"].encode()) % 8,
                             "excerpt": f"Extrait simulé relatif à « {req['title']} »."})
        items.append({
            "requirement_code": req["code"], "status": status, "evidence": evidence,
            "gap": None if status == "covered" else f"Preuve {'incomplète' if status == 'partial' else 'absente'} pour {req['code']}.",
            "recommendation": RECO.get(status),
        })

    total = len(items) or 1
    score = round((sum(1 for i in items if i["status"] == "covered") * 100
                   + sum(1 for i in items if i["status"] == "partial") * 50) / total)
    return {"score": score,
            "summary": f"Analyse simulée de {len(documents)} document(s) sur {len(items)} exigence(s) : score indicatif {score}/100.",
            "items": items}
