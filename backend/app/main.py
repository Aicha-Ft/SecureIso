from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app import models  # noqa: F401  (enregistre les tables)
from app.api.router import api_router
from app.config import get_settings
from app.database import Base, SessionLocal, engine
from app.seeds import seed
from app.services.storage import storage_root

settings = get_settings()


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(bind=engine)  # dev : tables créées au démarrage (Alembic pour la suite)
    storage_root()
    with SessionLocal() as db:
        seed(db)
    yield


app = FastAPI(title=settings.app_name, version="1.0.0", lifespan=lifespan,
              description="API de pré-évaluation ISO/IEC 27001 assistée par IA. "
                          "Pré-évaluation documentaire uniquement : aucune certification officielle.")

origins = ["*"] if settings.cors_origins == "*" else [o.strip() for o in settings.cors_origins.split(",")]
app.add_middleware(CORSMiddleware, allow_origins=origins, allow_credentials=False,
                   allow_methods=["*"], allow_headers=["*"])

app.include_router(api_router, prefix=settings.api_prefix)


@app.get("/health", tags=["Santé"])
def health():
    return {"status": "ok"}
