"""Stockage privé des PDF : jamais exposé en statique, téléchargement via endpoint protégé."""
import os
from pathlib import Path
from uuid import uuid4

from fastapi import HTTPException, UploadFile

from app.config import BASE_DIR, get_settings


def storage_root() -> Path:
    root = Path(get_settings().storage_dir)
    if not root.is_absolute():
        root = BASE_DIR / root
    root.mkdir(parents=True, exist_ok=True)
    return root


def absolute_path(relative: str) -> Path:
    return storage_root() / relative


def validate_pdf(upload: UploadFile) -> bytes:
    """Lit le fichier, vérifie la taille et la signature PDF."""
    max_bytes = get_settings().max_upload_mb * 1024 * 1024
    name = os.path.basename(upload.filename or "document.pdf")
    data = upload.file.read(max_bytes + 1)
    if len(data) > max_bytes:
        raise HTTPException(413, f"« {name} » dépasse {get_settings().max_upload_mb} Mo")
    if not data.startswith(b"%PDF"):
        raise HTTPException(400, f"« {name} » n'est pas un fichier PDF valide")
    return data


def save_pdf(evaluation_id: int, data: bytes) -> tuple[str, int]:
    folder = storage_root() / str(evaluation_id)
    folder.mkdir(parents=True, exist_ok=True)
    name = f"{uuid4().hex}.pdf"
    (folder / name).write_bytes(data)
    return f"{evaluation_id}/{name}", len(data)


def display_name(upload: UploadFile) -> str:
    return os.path.basename(upload.filename or "document.pdf")[:255]
