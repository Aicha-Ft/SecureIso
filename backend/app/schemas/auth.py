from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field, model_validator


class SignupRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=6, max_length=128)
    # Le rôle admin ne peut pas être choisi à l'inscription (créé par un admin / seed).
    role: Literal["company", "evaluator"] = "company"
    company_name: Optional[str] = Field(default=None, max_length=160)

    @model_validator(mode="after")
    def company_needs_name(self):
        if self.role == "company" and not (self.company_name or "").strip():
            raise ValueError("Le nom de l'entreprise est obligatoire pour le rôle Entreprise")
        return self


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    full_name: str
    email: str
    role: str
    company_name: Optional[str] = None
    is_active: bool = True
    created_at: datetime


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut
