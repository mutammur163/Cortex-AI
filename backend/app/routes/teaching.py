from fastapi import APIRouter, HTTPException, status

from app.schemas.request import TeachingRequest
from app.schemas.response import TeachingResponse
from app.services import gemini_service

router = APIRouter(prefix="/teaching", tags=["Adaptive Teaching"])


@router.post("", response_model=TeachingResponse, status_code=status.HTTP_200_OK)
async def adaptive_teaching(
    payload: TeachingRequest,
):
    """
    Generate an adaptive teaching response tailored to the student's error type.

    Teaching modes are automatically selected:
    - Concept Confusion   → Analogy
    - Missing Foundation  → Step-by-step
    - Procedural Error    → Step-by-step
    - Careless Mistake    → Simple
    - Shallow Understanding → Analogy
    """
    try:
        result = await gemini_service.generate_teaching(
            error_type=payload.error_type,
            topic=payload.topic,
        )
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail=f"AI error: {str(exc)}")

    return TeachingResponse(**result)
