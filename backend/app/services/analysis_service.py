"""
analysis_service.py — Business logic for cognitive error analysis.

Sits between routes and gemini_service — handles DB persistence
of attempts and orchestrates the Gemini call.
"""
from __future__ import annotations

from sqlalchemy.ext.asyncio import AsyncSession

from app.models.attempt import Attempt
from app.services import gemini_service
from app.schemas.request import AnalysisRequest, ExplanationRequest


async def run_analysis(req: AnalysisRequest, db: AsyncSession) -> dict:
    """
    1. Call Gemini to classify the error
    2. Persist the attempt to DB (if user_id provided)
    3. Return structured result
    """
    result = await gemini_service.classify_error(
        question=req.question,
        correct_answer=req.correct_answer,
        student_answer=req.student_answer,
        confidence=req.confidence,
    )

    attempt_id = None
    if req.user_id:
        attempt = Attempt(
            user_id=req.user_id,
            question=req.question,
            student_answer=req.student_answer,
            correct_answer=req.correct_answer,
            error_type=result.get("error_type"),
            confidence=req.confidence,
        )
        db.add(attempt)
        await db.flush()
        attempt_id = attempt.id

    result["attempt_id"] = attempt_id
    return result


async def run_explanation_evaluation(req: ExplanationRequest) -> dict:
    """Call Gemini to evaluate the student's explanation."""
    return await gemini_service.evaluate_explanation(req.explanation)
