"""
cognitive.py — Orchestration endpoint for the full cognitive learning flow.

POST /cognitive/analyze chains:
  1. Error diagnosis      (classify_error)
  2. Explanation scoring  (evaluate_explanation)
  3. Adaptive teaching    (generate_teaching)
  4. Learning tracking    (upsert_track)
  5. Cortex score         (calculate_cortex_score)
  6. Insight generation   (generate_insights)

All returned in a single combined response so the frontend
needs only one network round-trip per quiz interaction.
"""
from __future__ import annotations

import asyncio
import logging

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.db.database import get_db
from app.models.attempt import Attempt
from app.models.user import User
from app.schemas.request import CognitiveRequest
from app.schemas.response import CognitiveResponse
from app.services import gemini_service, learning_service
from app.services.scoring_service import calculate_cortex_score

logger = logging.getLogger("cortexai")

router = APIRouter(prefix="/cognitive", tags=["Cognitive Learning"])

# ── Error-type → teaching mode mapping (mirrors gemini_service) ──────────────
MODE_MAP = {
    "Concept Confusion": "Analogy",
    "Missing Foundation": "Step-by-step",
    "Procedural Error": "Step-by-step",
    "Careless Mistake": "Simple",
    "Shallow Understanding": "Step-by-step",
}


# ── Fallback responses ────────────────────────────────────────────────────────

_FALLBACK_ANALYSIS = {
    "error_type": "Shallow Understanding",
    "reason": "Could not fully analyze response.",
    "confidence_issue": False,
}

_FALLBACK_EXPLANATION = {
    "clarity": 5,
    "clarity_reason": "Unable to evaluate clarity.",
    "accuracy": 5,
    "accuracy_reason": "Unable to evaluate accuracy.",
    "depth": 5,
    "depth_reason": "Unable to evaluate depth.",
}

_FALLBACK_TEACHING = {
    "mode": "Simple",
    "explanation": "Review the concept carefully and try again with a fresh approach.",
}


# ── Helper: check if user exists in DB ───────────────────────────────────────

async def _user_exists(db: AsyncSession, user_id: str) -> bool:
    try:
        res = await db.execute(select(User).where(User.id == user_id))
        return res.scalar_one_or_none() is not None
    except Exception:
        return False


# ── Derive score inputs from analysis results ─────────────────────────────────

def _build_score_inputs(
    is_correct: bool,
    expl: dict,
    confidence_raw: int,
    prev_score: float | None,
) -> dict:
    """
    Map analysis outputs to the four Cortex Score dimension values.
    Weights: accuracy=30, clarity=30, consistency=25, confidence=15
    """
    # accuracy: 30pts — full marks if correct, 0 otherwise
    accuracy = 30.0 if is_correct else 0.0

    # clarity: 0–30 mapped from explanation score average (1–10 → 0–30)
    avg_expl = (expl["clarity"] + expl["accuracy"] + expl["depth"]) / 3
    clarity = round((avg_expl / 10) * 30, 2)

    # consistency: 25pts base — penalise if no prior score, reward improvement
    if prev_score is None:
        consistency = 15.0
    else:
        consistency = min(25.0, 15.0 + max(0, (clarity / 30) * 10))

    # confidence: 15pts — scale raw 1–5 to 0–15
    confidence_score = round(((confidence_raw - 1) / 4) * 15, 2)

    return {
        "accuracy": accuracy,
        "clarity": clarity,
        "consistency": consistency,
        "confidence": confidence_score,
    }


# ── Main route ────────────────────────────────────────────────────────────────

@router.post(
    "/analyze",
    response_model=CognitiveResponse,
    status_code=status.HTTP_200_OK,
)
async def cognitive_analyze(
    payload: CognitiveRequest,
    db: AsyncSession = Depends(get_db),
):
    """
    Run the full cognitive analysis pipeline for one quiz attempt.

    Steps:
    1. Classify error type (Gemini)
    2. Evaluate student explanation (Gemini)
    3. Generate adaptive teaching (Gemini)
    4. Upsert learning track in DB
    5. Calculate Cortex Score
    6. Generate human-readable insights
    """

    # ── Step 1+2: Run error classification and explanation evaluation in parallel
    try:
        analysis_result, expl_result = await asyncio.gather(
            gemini_service.classify_error(
                question=payload.question,
                correct_answer=payload.correct_answer,
                student_answer=payload.student_answer,
                confidence=payload.confidence,
            ),
            gemini_service.evaluate_explanation(payload.student_explanation),
        )
    except Exception as exc:
        logger.warning(f"Gemini parallel call failed: {exc}")
        analysis_result = _FALLBACK_ANALYSIS.copy()
        expl_result = _FALLBACK_EXPLANATION.copy()

    # Sanitise / fallback individual fields
    error_type = analysis_result.get("error_type", "Shallow Understanding")
    if error_type not in MODE_MAP:
        error_type = "Shallow Understanding"

    reason = analysis_result.get("reason", _FALLBACK_ANALYSIS["reason"])
    confidence_issue = bool(analysis_result.get("confidence_issue", False))

    for key in ("clarity", "accuracy", "depth"):
        if not isinstance(expl_result.get(key), (int, float)):
            expl_result[key] = 5
        expl_result[key] = max(1, min(10, int(expl_result[key])))

    for key in ("clarity_reason", "accuracy_reason", "depth_reason"):
        if not isinstance(expl_result.get(key), str):
            expl_result[key] = "No reason provided."

    # ── Step 3: Adaptive teaching
    try:
        teaching_result = await gemini_service.generate_teaching(
            error_type=error_type,
            topic=payload.topic,
        )
    except Exception as exc:
        logger.warning(f"Teaching generation failed: {exc}")
        teaching_result = _FALLBACK_TEACHING.copy()
        teaching_result["mode"] = MODE_MAP.get(error_type, "Simple")

    mode = teaching_result.get("mode", MODE_MAP.get(error_type, "Simple"))
    explanation_text = teaching_result.get(
        "explanation", _FALLBACK_TEACHING["explanation"]
    )

    # ── Step 4: Learning tracking (DB) — skip for guests not in users table
    is_correct = payload.student_answer.strip().lower() == payload.correct_answer.strip().lower()

    track_frequency = 1
    if payload.user_id and not is_correct:
        is_real_user = await _user_exists(db, payload.user_id)
        if is_real_user:
            try:
                track = await learning_service.upsert_track(
                    db=db,
                    user_id=payload.user_id,
                    topic=payload.topic,
                    error_type=error_type,
                )
                track_frequency = track.frequency
                await db.commit()
            except Exception as exc:
                logger.warning(f"Learning track upsert failed: {exc}")
                await db.rollback()

    # ── Step 5: Cortex Score
    score_inputs = _build_score_inputs(
        is_correct=is_correct,
        expl=expl_result,
        confidence_raw=payload.confidence,
        prev_score=payload.previous_cortex_score,
    )
    score_data = calculate_cortex_score(**score_inputs)

    # Persist score on latest attempt if user has real DB record
    if payload.user_id:
        try:
            is_real_user = await _user_exists(db, payload.user_id)
            if is_real_user:
                res = await db.execute(
                    select(Attempt)
                    .where(Attempt.user_id == payload.user_id)
                    .order_by(Attempt.created_at.desc())
                    .limit(1)
                )
                latest = res.scalar_one_or_none()
                if latest:
                    latest.cortex_score = score_data["cortex_score"]
                    await db.commit()
        except Exception as exc:
            logger.warning(f"Score persistence failed: {exc}")
            await db.rollback()

    # ── Step 6: Insights
    tracks_raw: list[dict] = []
    insights: list[str] = []
    if payload.user_id:
        try:
            tracks_raw = await learning_service.get_user_tracks(db, payload.user_id)
            insights = learning_service.generate_insights(tracks_raw)
        except Exception:
            pass

    # Build improvement delta
    improvement: float | None = None
    if payload.previous_cortex_score is not None:
        improvement = round(score_data["cortex_score"] - payload.previous_cortex_score, 2)

    return CognitiveResponse(
        # Error diagnosis
        error_type=error_type,
        reason=reason,
        confidence_issue=confidence_issue,
        is_correct=is_correct,
        # Explanation evaluation
        clarity=expl_result["clarity"],
        clarity_reason=expl_result["clarity_reason"],
        accuracy=expl_result["accuracy"],
        accuracy_reason=expl_result["accuracy_reason"],
        depth=expl_result["depth"],
        depth_reason=expl_result["depth_reason"],
        # Adaptive teaching
        teaching_mode=mode,
        teaching_explanation=explanation_text,
        # Score
        cortex_score=score_data["cortex_score"],
        score_breakdown=score_data["breakdown"],
        improvement=improvement,
        # Learning tracking
        error_frequency=track_frequency,
        insights=insights,
    )
