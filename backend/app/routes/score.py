from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.db.database import get_db
from app.models.attempt import Attempt
from app.schemas.request import ScoreUpdateRequest
from app.schemas.response import ScoreResponse
from app.services.scoring_service import calculate_cortex_score

router = APIRouter(prefix="/score", tags=["Cortex Score"])


@router.post("/update", response_model=ScoreResponse, status_code=status.HTTP_200_OK)
async def update_score(
    payload: ScoreUpdateRequest,
    db: AsyncSession = Depends(get_db),
):
    """
    Calculate and store the Cortex Score for a given attempt.
    Inputs are the four weighted dimensions (max values: accuracy=30, clarity=30, consistency=25, confidence=15).
    """
    score_data = calculate_cortex_score(
        accuracy=payload.accuracy,
        clarity=payload.clarity,
        consistency=payload.consistency,
        confidence=payload.confidence,
    )

    try:
        result = await db.execute(
            select(Attempt)
            .where(Attempt.user_id == payload.user_id)
            .order_by(Attempt.created_at.desc())
            .limit(1)
        )
        latest_attempt = result.scalar_one_or_none()
        if latest_attempt:
            latest_attempt.cortex_score = score_data["cortex_score"]
            await db.commit()
    except Exception:
        await db.rollback()

    return ScoreResponse(**score_data)


@router.get("/{user_id}", response_model=ScoreResponse, status_code=status.HTTP_200_OK)
async def get_score(
    user_id: str,
    db: AsyncSession = Depends(get_db),
):
    """
    Get the latest Cortex Score for a user.
    Derives approximate per-dimension breakdown from the stored total score.
    """
    _empty = ScoreResponse(
        cortex_score=0,
        breakdown={"accuracy": 0, "explanation": 0, "consistency": 0, "confidence": 0},
    )

    try:
        result = await db.execute(
            select(Attempt)
            .where(Attempt.user_id == user_id, Attempt.cortex_score.isnot(None))
            .order_by(Attempt.created_at.desc())
            .limit(1)
        )
        attempt = result.scalar_one_or_none()
        if not attempt or not attempt.cortex_score:
            return _empty

        # Derive approximate breakdown using the canonical weight ratios
        total = attempt.cortex_score
        breakdown = {
            "accuracy":    round(total * 0.30, 2),
            "explanation": round(total * 0.30, 2),
            "consistency": round(total * 0.25, 2),
            "confidence":  round(total * 0.15, 2),
        }

        return ScoreResponse(cortex_score=total, breakdown=breakdown)
    except Exception:
        return _empty
