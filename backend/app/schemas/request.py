from __future__ import annotations
from typing import Optional, Literal
from pydantic import BaseModel, EmailStr, Field


# ─── Auth ─────────────────────────────────────────────────────────────────────

class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(
        ...,
        min_length=8,
        max_length=72,
        description="8-72 characters (bcrypt limit)",
    )
    full_name: Optional[str] = None
    role: Literal["student", "teacher", "admin"] = "student"


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1, max_length=72, description="Max 72 characters (bcrypt limit)")


# ─── Chat ─────────────────────────────────────────────────────────────────────

class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=4000)
    user_id: str


# ─── Analysis ─────────────────────────────────────────────────────────────────

class AnalysisRequest(BaseModel):
    question: str = Field(..., min_length=1)
    correct_answer: str = Field(..., min_length=1)
    student_answer: str = Field(..., min_length=1)
    confidence: int = Field(..., ge=1, le=5, description="Student confidence 1-5")
    user_id: Optional[str] = None


class ExplanationRequest(BaseModel):
    explanation: str = Field(..., min_length=1, max_length=5000)


# ─── Teaching ─────────────────────────────────────────────────────────────────

class TeachingRequest(BaseModel):
    error_type: Literal[
        "Concept Confusion",
        "Missing Foundation",
        "Procedural Error",
        "Careless Mistake",
        "Shallow Understanding",
    ]
    topic: str = Field(..., min_length=1)


# ─── Score ────────────────────────────────────────────────────────────────────

class ScoreUpdateRequest(BaseModel):
    user_id: str
    accuracy: float = Field(..., ge=0, le=30)
    clarity: float = Field(..., ge=0, le=30)
    consistency: float = Field(..., ge=0, le=25)
    confidence: float = Field(..., ge=0, le=15)


# ─── Cognitive (combined orchestration) ───────────────────────────────────────

class CognitiveRequest(BaseModel):
    """
    Single payload for the full cognitive analysis flow:
    error diagnosis → explanation evaluation → adaptive teaching → score + tracking.
    """
    user_id: Optional[str] = None
    topic: str = Field(..., min_length=1, description="Concept / topic being tested")
    question: str = Field(..., min_length=1)
    correct_answer: str = Field(..., min_length=1)
    student_answer: str = Field(..., min_length=1)
    student_explanation: str = Field(
        ..., min_length=1, max_length=5000,
        description="Student's own explanation of their reasoning"
    )
    confidence: int = Field(..., ge=1, le=5, description="Self-rated confidence 1-5")
    previous_cortex_score: Optional[float] = Field(
        None, ge=0, le=100, description="Previous score for improvement delta"
    )


# ─── Learning Insights ────────────────────────────────────────────────────────

class LearningInsightRequest(BaseModel):
    user_id: str
