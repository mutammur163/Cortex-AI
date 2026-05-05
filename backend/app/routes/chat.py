from datetime import datetime, timezone

from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.db.database import get_db
from app.models.chat import ChatHistory
from app.schemas.request import ChatRequest
from app.schemas.response import ChatResponse
from app.services import gemini_service
from app.services import memory_service
from app.services import learning_service

router = APIRouter(prefix="/chat", tags=["AI Chat"])


@router.post("", response_model=ChatResponse, status_code=status.HTTP_200_OK)
async def chat(
    payload: ChatRequest,
    db: AsyncSession = Depends(get_db),
):
    """
    Send a message to the AI tutor.
    - Loads last 6 chat messages for context
    - Calls Gemini for a response
    - Persists the exchange to chat_history
    """
    # ── Short-term memory: recent messages ──────────────────────────────────
    recent_messages = await memory_service.get_recent_messages(
        db,
        user_id=payload.user_id,
        limit=10,
    )

    # ── Semantic memory: retrieve top-K relevant past messages ──────────────
    user_embedding = await memory_service.embed_text(payload.message)
    semantic_memory = await memory_service.semantic_search_messages(
        db,
        user_id=payload.user_id,
        query_embedding=user_embedding,
        top_k=5,
    )

    # ── Long-term memory: learning tracks → insights ───────────────────────
    tracks = await learning_service.get_user_tracks(db, payload.user_id, limit=10)
    learning_insights = learning_service.generate_insights(tracks)

    # Store the user's message (best-effort, non-blocking for chat response)
    await memory_service.store_chat_message(
        db,
        user_id=payload.user_id,
        message=payload.message,
        role="user",
        topic=None,
        embedding=user_embedding,
    )

    # Call Gemini (with graceful fallback for AI service errors)
    try:
        ai_response = await gemini_service.generate_chat_response(
            message=payload.message,
            history=recent_messages,
            semantic_memory=semantic_memory,
            learning_insights=learning_insights,
        )
    except Exception as exc:
        print("CHAT ENDPOINT ERROR:", repr(exc))
        ai_response = (
            f"👋 Hi! I received your message: '{payload.message}'.\n\n"
            "I'm currently in **offline/demo mode** because the AI service is unavailable. "
            "Please check your API key and billing status.\n\n"
            "In the meantime, feel free to explore the UI and features!"
        )

    # Store the AI reply (best-effort)
    ai_embedding = await memory_service.embed_text(ai_response)
    history_id = await memory_service.store_chat_message(
        db,
        user_id=payload.user_id,
        message=ai_response,
        role="ai",
        topic=None,
        embedding=ai_embedding,
    )

    return ChatResponse(
        response=ai_response,
        user_id=payload.user_id,
        history_id=history_id,
        timestamp=datetime.now(timezone.utc),
    )


@router.get("/history/{user_id}", tags=["AI Chat"])
async def get_chat_history(
    user_id: str,
    limit: int = 20,
    db: AsyncSession = Depends(get_db),
):
    """Retrieve chat history for a user."""
    try:
        result = await db.execute(
            select(ChatHistory)
            .where(ChatHistory.user_id == user_id)
            .order_by(ChatHistory.created_at.desc())
            .limit(limit)
        )
        rows = result.scalars().all()
        return {
            "user_id": user_id,
            "history": [
                {
                    "id": r.id,
                    "role": r.role,
                    "message": r.message,
                    "topic": r.topic,
                    "timestamp": r.created_at,
                }
                for r in reversed(rows)
            ],
        }
    except Exception:
        return {"user_id": user_id, "history": []}
