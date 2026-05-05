from __future__ import annotations

from typing import Optional

import anyio
from sqlalchemy import select, text
from sqlalchemy.ext.asyncio import AsyncSession

import google.generativeai as genai

from app.config import settings
from app.models.chat import ChatHistory

genai.configure(api_key=settings.GEMINI_API_KEY)


async def embed_text(text_to_embed: str) -> Optional[list[float]]:
    """Generate a vector embedding for semantic search.

    Returns None on failure to keep the main chat flow resilient.
    """

    def _embed_sync() -> list[float]:
        result = genai.embed_content(
            model=settings.GEMINI_EMBEDDING_MODEL,
            content=text_to_embed,
        )
        embedding = result.get("embedding")
        if not embedding or not isinstance(embedding, list):
            raise ValueError("Embedding missing from Gemini response")
        return embedding

    try:
        return await anyio.to_thread.run_sync(_embed_sync)
    except Exception:
        return None


async def store_chat_message(
    db: AsyncSession,
    *,
    user_id: str,
    message: str,
    role: str,
    topic: str | None = None,
    embedding: list[float] | None = None,
) -> Optional[str]:
    try:
        record = ChatHistory(
            user_id=user_id,
            message=message,
            role=role,
            topic=topic,
            embedding=embedding,
        )
        db.add(record)
        await db.flush()
        return record.id
    except Exception:
        await db.rollback()
        return None


async def get_recent_messages(
    db: AsyncSession,
    *,
    user_id: str,
    limit: int = 10,
) -> list[dict]:
    try:
        result = await db.execute(
            select(ChatHistory)
            .where(ChatHistory.user_id == user_id)
            .order_by(ChatHistory.created_at.desc())
            .limit(limit)
        )
        rows = list(reversed(result.scalars().all()))
        return [
            {
                "id": r.id,
                "role": r.role,
                "message": r.message,
                "topic": r.topic,
                "timestamp": r.created_at,
            }
            for r in rows
        ]
    except Exception:
        return []


async def semantic_search_messages(
    db: AsyncSession,
    *,
    user_id: str,
    query_embedding: list[float] | None,
    top_k: int = 5,
) -> list[dict]:
    """Return semantically similar past messages (user+ai) for this user.

    Uses pgvector distance (<->). Returns [] if embeddings are unavailable.
    """
    if not query_embedding:
        return []

    try:
        stmt = text(
            """
            SELECT id, user_id, role, message, topic, created_at,
                   (embedding <-> :q) AS distance
            FROM chat_history
            WHERE user_id = :user_id
              AND embedding IS NOT NULL
            ORDER BY embedding <-> :q
            LIMIT :top_k
            """
        )
        result = await db.execute(
            stmt,
            {
                "q": query_embedding,
                "user_id": user_id,
                "top_k": top_k,
            },
        )
        rows = result.mappings().all()
        return [
            {
                "id": str(r["id"]),
                "role": r["role"],
                "message": r["message"],
                "topic": r["topic"],
                "timestamp": r["created_at"],
                "distance": float(r["distance"]) if r["distance"] is not None else None,
            }
            for r in rows
        ]
    except Exception:
        return []
