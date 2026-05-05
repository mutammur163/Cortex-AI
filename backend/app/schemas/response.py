from __future__ import annotations
from typing import Optional, Literal, Dict, Any, List
from datetime import datetime
from pydantic import BaseModel


# ─── Auth ─────────────────────────────────────────────────────────────────────

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int


class UserResponse(BaseModel):
    id: str
    email: str
    full_name: Optional[str]
    role: str
    is_active: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class AuthResponse(BaseModel):
    token: TokenResponse
    user: UserResponse


# ─── Chat ─────────────────────────────────────────────────────────────────────

class ChatResponse(BaseModel):
    response: str
    user_id: str
    history_id: Optional[str] = None
    timestamp: datetime


# ─── Analysis ─────────────────────────────────────────────────────────────────

class AnalysisResponse(BaseModel):
    error_type: Literal[
        "Concept Confusion",
        "Missing Foundation",
        "Procedural Error",
        "Careless Mistake",
        "Shallow Understanding",
    ]
    reason: str
    confidence_issue: bool
    attempt_id: Optional[str] = None


class ExplanationResponse(BaseModel):
    clarity: int
    clarity_reason: str
    accuracy: int
    accuracy_reason: str
    depth: int
    depth_reason: str


# ─── Teaching ─────────────────────────────────────────────────────────────────

class TeachingResponse(BaseModel):
    mode: Literal["Simple", "Analogy", "Step-by-step"]
    explanation: str


# ─── Score ────────────────────────────────────────────────────────────────────

class ScoreBreakdown(BaseModel):
    accuracy: float
    explanation: float
    consistency: float
    confidence: float


class ScoreResponse(BaseModel):
    cortex_score: float
    breakdown: ScoreBreakdown


# ─── Cognitive (orchestration) ───────────────────────────────────────────────

class CognitiveResponse(BaseModel):
    """Combined response from the full cognitive analysis pipeline."""
    # ── Error Diagnosis ──
    error_type: Literal[
        "Concept Confusion",
        "Missing Foundation",
        "Procedural Error",
        "Careless Mistake",
        "Shallow Understanding",
    ]
    reason: str
    confidence_issue: bool
    is_correct: bool

    # ── Explanation Evaluation ──
    clarity: int
    clarity_reason: str
    accuracy: int
    accuracy_reason: str
    depth: int
    depth_reason: str

    # ── Adaptive Teaching ──
    teaching_mode: Literal["Simple", "Analogy", "Step-by-step"]
    teaching_explanation: str

    # ── Cortex Score ──
    cortex_score: float
    score_breakdown: ScoreBreakdown
    improvement: Optional[float] = None

    # ── Learning Tracking ──
    error_frequency: int = 1
    insights: List[str] = []


# ─── Generic ──────────────────────────────────────────────────────────────────

class SuccessResponse(BaseModel):
    success: bool = True
    message: str
    data: Optional[Dict[str, Any]] = None


class ErrorResponse(BaseModel):
    success: bool = False
    error: str
    detail: Optional[str] = None
