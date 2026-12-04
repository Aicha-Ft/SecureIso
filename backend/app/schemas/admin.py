from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class StatsOut(BaseModel):
    total_evaluations: int
    total_users: int
    average_score: float
    validation_rate: float          # % de demandes validées sur le total
    avg_processing_hours: float     # délai moyen création -> validation
    users_by_role: dict[str, int]
    evaluations_by_status: dict[str, int]
    recent_activity: list[dict]
    top_companies: list[dict]


class AdminUserCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=6, max_length=128)
    role: Literal["company", "evaluator", "admin"]
    company_name: Optional[str] = None


class RoleUpdate(BaseModel):
    role: Optional[Literal["company", "evaluator", "admin"]] = None
    is_active: Optional[bool] = None


class RequirementIn(BaseModel):
    code: str = Field(min_length=1, max_length=20)
    title: str = Field(min_length=2, max_length=255)
    description: str = ""
    category: str = Field(min_length=2, max_length=60)


class RequirementOut(RequirementIn):
    model_config = ConfigDict(from_attributes=True)

    id: int
