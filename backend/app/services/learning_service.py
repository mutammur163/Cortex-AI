"""
learning_service.py — Learning Tracking Module.

Tracks per-student, per-topic error patterns and generates insights.
Implements: upsert on (user_id, topic, error_type), insight generation.
"""
from __future__ import annotations

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.models.learning_track import LearningTrack


ERROR_INSIGHT_MAP = {
    "Concept Confusion": "confused the concept",
    "Missing Foundation": "lacked foundational knowledge on",
    "Procedural Error": "made procedural errors with",
    "Careless Mistake": "made careless mistakes on",
    "Shallow Understanding": "showed shallow understanding of",
}


async def upsert_track(
    db: AsyncSession,
    user_id: str,
    topic: str,
    error_type: str,
) -> LearningTrack:
    """
    If a record for (user_id, topic, error_type) already exists, increment
    frequency. Otherwise create a new record. Returns the updated/created track.
    """
    topic_clean = topic.strip()[:255]
    error_clean = error_type.strip()[:100]

    try:
        result = await db.execute(
            select(LearningTrack).where(
                LearningTrack.user_id == user_id,
                LearningTrack.topic == topic_clean,
                LearningTrack.error_type == error_clean,
            )
        )
        track = result.scalar_one_or_none()

        if track:
            track.frequency += 1
        else:
            track = LearningTrack(
                user_id=user_id,
                topic=topic_clean,
                error_type=error_clean,
                frequency=1,
            )
            db.add(track)

        await db.flush()
        return track
    except Exception:
        # Graceful degradation — never crash the main flow
        await db.rollback()
        return LearningTrack(
            user_id=user_id,
            topic=topic_clean,
            error_type=error_clean,
            frequency=1,
        )


async def get_user_tracks(
    db: AsyncSession,
    user_id: str,
    limit: int = 10,
) -> list[dict]:
    """Return a user's top error patterns sorted by frequency."""
    try:
        result = await db.execute(
            select(LearningTrack)
            .where(LearningTrack.user_id == user_id)
            .order_by(LearningTrack.frequency.desc())
            .limit(limit)
        )
        tracks = result.scalars().all()
        return [
            {
                "topic": t.topic,
                "error_type": t.error_type,
                "frequency": t.frequency,
            }
            for t in tracks
        ]
    except Exception:
        return []


def generate_insights(tracks: list[dict]) -> list[str]:
    """
    Turn raw track data into human-readable insight strings.
    Example: "You have confused recursion with iteration 3 times."
    """
    insights = []
    for t in tracks:
        phrase = ERROR_INSIGHT_MAP.get(t["error_type"], "struggled with")
        freq = t["frequency"]
        times = "time" if freq == 1 else "times"
        insights.append(
            f"You have {phrase} '{t['topic']}' {freq} {times}."
        )

    # Add a general recommendation if there are patterns
    if tracks:
        most_common_error = max(tracks, key=lambda x: x["frequency"])
        error = most_common_error["error_type"]
        if error in ("Concept Confusion", "Shallow Understanding"):
            insights.append("You need to improve conceptual understanding.")
        elif error in ("Missing Foundation",):
            insights.append("Focus on building stronger foundational knowledge.")
        elif error in ("Procedural Error",):
            insights.append("Practice step-by-step problem solving regularly.")

    return insights
