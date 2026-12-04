import os
import tempfile
from pathlib import Path

# Environnement de test : SQLite fichier + IA simulée sans délai. À définir AVANT d'importer l'app.
_tmp = Path(tempfile.mkdtemp(prefix="secureiso_test_"))
os.environ["DATABASE_URL"] = f"sqlite:///{_tmp / 'test.db'}"
os.environ["STORAGE_DIR"] = str(_tmp / "storage")
os.environ["MOCK_AI_DELAY"] = "0"
os.environ["USE_MOCK_AI"] = "true"
os.environ["SEED_DEMO"] = "true"

import pytest
from fastapi.testclient import TestClient

from app.main import app


@pytest.fixture(scope="session")
def client():
    with TestClient(app) as c:
        yield c


def login(client, email, password="123456"):
    r = client.post("/api/v1/auth/login", json={"email": email, "password": password})
    assert r.status_code == 200, r.text
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


@pytest.fixture(scope="session")
def company(client):
    return login(client, "company@test.com")


@pytest.fixture(scope="session")
def evaluator(client):
    return login(client, "evaluator@test.com")


@pytest.fixture(scope="session")
def admin(client):
    return login(client, "admin@test.com")
