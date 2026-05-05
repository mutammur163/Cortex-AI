"""
gemini_service.py — All Google Gemini API interactions.

Every public function in this module builds a structured prompt,
calls the Gemini API, and returns a parsed Python dict.
"""
from __future__ import annotations

import google.generativeai as genai

from app.config import settings
from app.utils.helpers import extract_json

genai.configure(api_key=settings.GEMINI_API_KEY)
_model = None
_model_name = None


def _set_model(name: str) -> None:
    global _model, _model_name
    _model = genai.GenerativeModel(name)
    _model_name = name


def _pick_fallback_model_name() -> str:
    preferred = [
        settings.GEMINI_MODEL,
        "gemini-2.5-flash",
        "gemini-2.0-flash",
        "gemini-2.0-flash-001",
        "gemini-flash-latest",
        "gemini-2.5-pro",
        "gemini-pro-latest",
    ]

    try:
        available = [m.name for m in genai.list_models()]
    except Exception:
        available = []

    available_set = set(available)
    for name in preferred:
        if name in available_set:
            return name
        if f"models/{name}" in available_set:
            return f"models/{name}"

    # As a last resort, pick the first model returned by the API.
    if available:
        return available[0]

    return settings.GEMINI_MODEL


# ─── Internal helper ──────────────────────────────────────────────────────────

async def _generate(prompt: str) -> str:
    """Call Gemini and return the raw text response."""
    global _model
    if _model is None:
        _set_model(_pick_fallback_model_name())

    try:
        response = await _model.generate_content_async(prompt)
        return response.text
    except Exception as exc:
        msg = str(exc)
        needs_fallback = (
            "models/" in msg
            and (
                "not found" in msg.lower()
                or "not supported" in msg.lower()
                or "404" in msg
            )
        )
        if needs_fallback:
            try:
                _set_model(_pick_fallback_model_name())
                response = await _model.generate_content_async(prompt)
                return response.text
            except Exception:
                raise
        raise


# ─── 1. Chat response ─────────────────────────────────────────────────────────

async def generate_chat_response(
    message: str,
    history: list[dict] | None = None,
    semantic_memory: list[dict] | None = None,
    learning_insights: list[str] | None = None,
) -> str:
    """
    Generate a conversational AI tutor response.
    Includes prior chat history for context.
    """
    recent_text = ""
    if history:
        for h in history[-10:]:
            role = h.get("role") or "user"
            msg = h.get("message") or ""
            if role == "ai":
                recent_text += f"Cortex: {msg}\n"
            else:
                recent_text += f"Student: {msg}\n"

    semantic_text = ""
    if semantic_memory:
        for m in semantic_memory[:5]:
            role = m.get("role") or "user"
            msg = (m.get("message") or "").strip()
            if not msg:
                continue
            if role == "ai":
                semantic_text += f"Cortex: {msg}\n"
            else:
                semantic_text += f"Student: {msg}\n"

    insights_text = ""
    if learning_insights:
        insights_text = "\n".join(f"- {i}" for i in learning_insights[:8])

    prompt = f"""You are CortexAI, an expert AI learning tutor with memory. Your goal is to:
- Explain concepts clearly and adapt to the student's level
- Be encouraging and Socratic in your approach
- Identify potential misconceptions in student questions
- Use prior context and past mistakes to avoid repeating unhelpful explanations

Long-term learning signals (past mistakes/patterns):
{insights_text}

Semantically relevant past context (most related snippets):
{semantic_text}

Recent conversation (last messages):
{recent_text}

Student's new message: {message}

Behavior rules:
- If you see the student repeating a misconception, explicitly reference it and correct it.
- If the student already received an explanation, reframe it differently (new example/analogy/step-by-step), don't just repeat.
- Keep the answer focused. Ask 1-2 clarifying questions when needed.

Provide a helpful, educational response. Be concise but thorough."""

    return await _generate(prompt)


# ─── 2. Cognitive error classification ───────────────────────────────────────

async def classify_error(
    question: str,
    correct_answer: str,
    student_answer: str,
    confidence: int,
) -> dict:
    """
    Classify the type of cognitive error in a student's answer.
    Returns structured JSON matching AnalysisResponse schema.
    """
    prompt = f"""You are a cognitive learning analyst. Analyze this student's answer.

Question: {question}
Correct Answer: {correct_answer}
Student's Answer: {student_answer}
Student's Confidence (1-5): {confidence}

Classify the error and return ONLY valid JSON with this exact structure:
{{
  "error_type": "<one of: Concept Confusion | Missing Foundation | Procedural Error | Careless Mistake | Shallow Understanding>",
  "reason": "<1-2 sentence explanation of WHY the student made this error>",
  "confidence_issue": <true if confidence doesn't match performance, else false>
}}

Rules:
- error_type MUST be exactly one of the five options listed
- confidence_issue is true if confidence >= 4 but answer is wrong, or confidence <= 2 but answer is correct
- reason should be specific to this student's actual mistake"""

    raw = await _generate(prompt)
    return extract_json(raw)


# ─── 3. Explanation evaluation ────────────────────────────────────────────────

async def evaluate_explanation(explanation: str) -> dict:
    """
    Score a student's explanation on clarity, accuracy, and depth.
    Returns structured JSON matching ExplanationResponse schema.
    """
    prompt = f"""You are an expert educator evaluating a student's explanation.

Student's explanation: "{explanation}"

Evaluate it and return ONLY valid JSON with this exact structure:
{{
  "clarity": <integer 1-10>,
  "clarity_reason": "<specific feedback on how clear the explanation is>",
  "accuracy": <integer 1-10>,
  "accuracy_reason": "<specific feedback on factual accuracy>",
  "depth": <integer 1-10>,
  "depth_reason": "<specific feedback on conceptual depth and completeness>"
}}

Be honest but constructive. Scores should reflect actual quality."""

    raw = await _generate(prompt)
    return extract_json(raw)


# ─── 4. Adaptive teaching ────────────────────────────────────────────────────

async def generate_teaching(error_type: str, topic: str) -> dict:
    """
    Generate an adaptive teaching response based on the identified error type.
    Returns structured JSON matching TeachingResponse schema.
    """
    mode_map = {
        "Concept Confusion": "Analogy",
        "Missing Foundation": "Step-by-step",
        "Procedural Error": "Step-by-step",
        "Careless Mistake": "Simple",
        "Shallow Understanding": "Analogy",
    }
    mode = mode_map.get(error_type, "Simple")

    mode_instructions = {
        "Simple": "Explain in the simplest possible terms, avoiding jargon.",
        "Analogy": "Use a vivid, relatable real-world analogy to build intuition.",
        "Step-by-step": "Break the concept into numbered sequential steps, each building on the last.",
    }

    prompt = f"""You are CortexAI, an adaptive AI tutor.

A student has shown a "{error_type}" error regarding the topic: "{topic}".

Teaching mode: {mode}
Instruction: {mode_instructions[mode]}

Return ONLY valid JSON with this exact structure:
{{
  "mode": "{mode}",
  "explanation": "<your adaptive teaching explanation for this student>"
}}

The explanation should directly address the {error_type} error and teach {topic} using the {mode} approach."""

    raw = await _generate(prompt)
    result = extract_json(raw)
    result["mode"] = mode  # Ensure mode matches enum regardless of Gemini output
    return result


async def generate_quiz(
    history: list[dict] | None = None,
    num_questions: int = 5,
) -> dict:
    history_text = ""
    if history:
        for h in history[-12:]:
            msg = h.get("message") or ""
            resp = h.get("response") or ""
            history_text += f"Student: {msg}\nCortex: {resp}\n"

    prompt = f"""You are CortexAI, an expert learning tutor.

Your task: generate a short quiz based strictly on the student's recent conversation.

Step 1 — Identify the key topics from the conversation below.
Step 2 — Generate questions that directly test understanding of those specific topics.

Conversation:
{history_text}

Return ONLY valid JSON with this exact structure:
{{
  "topic": "<short topic name derived from the key topics discussed>",
  "questions": [
    {{
      "id": 1,
      "type": "mcq",
      "question": "<question testing one of the discussed topics>",
      "options": ["A", "B", "C", "D"],
      "correct": 0
    }}
  ]
}}

Rules:
- Generate exactly {num_questions} questions.
- Every question must directly relate to a topic that was actually discussed in the conversation.
- Mix types: mcq and text. Include ONE slider question with type "slider" asking confidence.
- For mcq: always include options and correct as 0-3.
- For text: include an optional "hint" field.
- Ensure ids are 1..{num_questions}.
"""

    raw = await _generate(prompt)
    return extract_json(raw)
