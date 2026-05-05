"""
learning.py — Routes for the Learning Tracking Module.

GET /learning/insights/{user_id}
    Returns the student's error patterns + human-readable insights.
"""
from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.database import get_db
from app.services import learning_service

router = APIRouter(prefix="/learning", tags=["Learning Tracking"])


@router.get("/insights/{user_id}")
async def get_learning_insights(
    user_id: str,
    limit: int = 10,
    db: AsyncSession = Depends(get_db),
):
    """
    Return a student's top recurring error patterns and human-readable
    insight strings derived from their learning track history.

    Response shape:
    {
        "user_id": "...",
        "tracks": [
            { "topic": "...", "error_type": "...", "frequency": N }
        ],
        "insights": [
            "You have confused 'recursion' 3 times.",
            "You need to improve conceptual understanding."
        ]
    }
    """
    tracks = await learning_service.get_user_tracks(db, user_id, limit=limit)
    insights = learning_service.generate_insights(tracks)

    return {
        "user_id": user_id,
        "tracks": tracks,
        "insights": insights,
    }
