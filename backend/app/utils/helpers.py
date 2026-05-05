import json
import re
from typing import Any


def extract_json(text: str) -> dict[str, Any]:
    """
    Extract the first JSON object from a Gemini response string.
    Gemini sometimes wraps JSON in markdown code fences — this handles both.
    """
    # Strip markdown code fences if present
    cleaned = re.sub(r"```(?:json)?\s*", "", text).strip().rstrip("```").strip()

    # Try direct parse first
    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        pass

    # Fallback: find first {...} block
    match = re.search(r"\{.*\}", cleaned, re.DOTALL)
    if match:
        try:
            return json.loads(match.group())
        except json.JSONDecodeError:
            pass

    raise ValueError(f"Could not extract valid JSON from Gemini response:\n{text[:300]}")


def clamp(value: float, min_val: float, max_val: float) -> float:
    """Clamp a numeric value between min and max."""
    return max(min_val, min(max_val, value))


def build_error_response(error: str, detail: str | None = None) -> dict:
    return {"success": False, "error": error, "detail": detail}
