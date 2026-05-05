import uuid
import enum
from datetime import datetime

from sqlalchemy import String, Enum as SAEnum, DateTime, Float, Integer, ForeignKey, func, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.db.database import Base


class ErrorType(str, enum.Enum):
    concept_confusion = "Concept Confusion"
    missing_foundation = "Missing Foundation"
    procedural_error = "Procedural Error"
    careless_mistake = "Careless Mistake"
    shallow_understanding = "Shallow Understanding"


class Attempt(Base):
    __tablename__ = "attempts"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid.uuid4())
    )
    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id"), nullable=False, index=True)
    question: Mapped[str] = mapped_column(Text, nullable=False)
    student_answer: Mapped[str] = mapped_column(Text, nullable=False)
    correct_answer: Mapped[str] = mapped_column(Text, nullable=True)
    error_type: Mapped[str] = mapped_column(
        SAEnum(ErrorType), nullable=True
    )
    confidence: Mapped[int] = mapped_column(Integer, nullable=True)
    cortex_score: Mapped[float] = mapped_column(Float, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
