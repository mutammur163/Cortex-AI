from fastapi import APIRouter, Depends, status
from pydantic import BaseModel, Field
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.database import get_db
from app.services import gemini_service

router = APIRouter(prefix="/quiz", tags=["Quiz"])


class QuizGenerateRequest(BaseModel):
    user_id: str | None = None
    history: list[dict] = Field(default_factory=list)
    num_questions: int = 5


@router.post("/generate", status_code=status.HTTP_200_OK)
async def generate_quiz(payload: QuizGenerateRequest, db: AsyncSession = Depends(get_db)):
    try:
        data = await gemini_service.generate_quiz(
            history=payload.history,
            num_questions=payload.num_questions,
        )
        return data
    except Exception:
        return {
            "questions": [
                {
                    "id": 1,
                    "type": "mcq",
                    "question": "Based on your recent chat, what is the key idea you were exploring?",
                    "options": [
                        "Definitions and intuition",
                        "Implementation details",
                        "Evaluation and pitfalls",
                        "All of the above",
                    ],
                    "correct": 3,
                },
                {
                    "id": 2,
                    "type": "text",
                    "question": "Explain the main concept you discussed in your own words.",
                    "hint": "Use an example if possible.",
                },
                {
                    "id": 3,
                    "type": "slider",
                    "question": "How confident are you about this topic?",
                },
            ],
            "topic": "General",
        }
