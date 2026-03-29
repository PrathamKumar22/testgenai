from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

# ── Auth ──────────────────────────────────────────
class UserCreate(BaseModel):
    username:  str
    email:     EmailStr
    password:  str

class UserOut(BaseModel):
    id:         int
    username:   str
    email:      str
    is_admin:   bool
    created_at: datetime

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type:   str

class LoginRequest(BaseModel):
    email:    str
    password: str

# ── Website ───────────────────────────────────────
class WebsiteCreate(BaseModel):
    url:            str
    depth:          Optional[str] = "standard"
    test_types:     Optional[List[str]] = ["functional"]
    natural_input:  Optional[str] = ""

class WebsiteOut(BaseModel):
    id:         int
    url:        str
    depth:      str
    status:     str
    created_at: datetime

    class Config:
        from_attributes = True

# ── Test Case ─────────────────────────────────────
class TestCaseOut(BaseModel):
    id:         int
    name:       str
    type:       str
    status:     str
    duration:   Optional[str]
    severity:   Optional[str]

    class Config:
        from_attributes = True

# ── Report ────────────────────────────────────────
class ReportOut(BaseModel):
    id:          int
    website_id:  int
    total_cases: int
    passed:      int
    failed:      int
    coverage:    float
    ai_score:    float
    nlp_tests:   int
    bugs_found:  str
    duration:    Optional[str]
    created_at:  datetime

    class Config:
        from_attributes = True