from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.database import get_db
from app.schemas.request import AnalysisRequest, ExplanationRequest
from app.schemas.response import AnalysisResponse, ExplanationResponse
from app.services import analysis_service

router = APIRouter(prefix="/analysis", tags=["Cognitive Analysis"])


@router.post("", response_model=AnalysisResponse, status_code=status.HTTP_200_OK)
async def analyze_attempt(
    payload: AnalysisRequest,
    db: AsyncSession = Depends(get_db),
):
    """
    Analyze a student's answer using Gemini cognitive analysis.
    Returns error type, reason, and confidence calibration flag.
    Persists the attempt to the database.
    """
    try:
        result = await analysis_service.run_analysis(payload, db)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail=f"AI error: {str(exc)}")

    return AnalysisResponse(**result)


@router.post("/explanation", response_model=ExplanationResponse, status_code=status.HTTP_200_OK)
async def evaluate_explanation(
    payload: ExplanationRequest,
):
    """
    Score a student's explanation on clarity, accuracy, and depth.
    Each dimension is scored 1–10 with a specific reason.
    """
    try:
        result = await analysis_service.run_explanation_evaluation(payload)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail=f"AI error: {str(exc)}")

    return ExplanationResponse(**result)
