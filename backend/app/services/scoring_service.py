"""
scoring_service.py — Cortex Score calculation engine.

The Cortex Score is a weighted composite of four dimensions:
  accuracy     → max 30 pts  (factual correctness)
  clarity      → max 30 pts  (explanation quality)
  consistency  → max 25 pts  (stable performance over time)
  confidence   → max 15 pts  (calibrated self-assessment)
  ─────────────────────────────
  TOTAL        → max 100 pts
"""
from __future__ import annotations

from app.utils.helpers import clamp


WEIGHTS = {
    "accuracy": 30,
    "clarity": 30,
    "consistency": 25,
    "confidence": 15,
}


def calculate_cortex_score(
    accuracy: float,
    clarity: float,
    consistency: float,
    confidence: float,
) -> dict:
    """
    Validate inputs are within their allowed ranges, then compute
    the composite Cortex Score.
    """
    clamped = {
        "accuracy": clamp(accuracy, 0, WEIGHTS["accuracy"]),
        "clarity": clamp(clarity, 0, WEIGHTS["clarity"]),
        "consistency": clamp(consistency, 0, WEIGHTS["consistency"]),
        "confidence": clamp(confidence, 0, WEIGHTS["confidence"]),
    }

    total = sum(clamped.values())

    return {
        "cortex_score": round(total, 2),
        "breakdown": {
            "accuracy": clamped["accuracy"],
            "explanation": clamped["clarity"],   # label alias for API response
            "consistency": clamped["consistency"],
            "confidence": clamped["confidence"],
        },
    }
