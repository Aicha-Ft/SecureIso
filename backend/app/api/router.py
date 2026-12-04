from fastapi import APIRouter

from app.api import admin, auth, evaluations

api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(evaluations.router)
api_router.include_router(admin.router)
