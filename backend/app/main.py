from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import settings
from app.db.database import create_tables
from app.routes import auth, chat, analysis, score, teaching, user, quiz, cognitive, learning


# ─── Lifespan ─────────────────────────────────────────────────────────────────

import logging
logger = logging.getLogger("cortexai")

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Run startup and shutdown logic."""
    try:
        await create_tables()
        logger.info("✅ Database connected and tables ready.")
    except Exception as exc:
        logger.warning(f"⚠️  DB connection failed at startup: {exc}. Check DATABASE_URL.")
    yield
    # Shutdown — nothing to clean up for now


# ─── App factory ──────────────────────────────────────────────────────────────

app = FastAPI(
    title="CortexAI API",
    description=(
        "Production-ready REST API for the CortexAI adaptive learning platform. "
        "Powered by Google Gemini and PostgreSQL."
    ),
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# ─── CORS ─────────────────────────────────────────────────────────────────────
# Restrict in production — update ALLOWED_ORIGINS in .env

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ─── Global error handler ─────────────────────────────────────────────────────

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    response = JSONResponse(
        status_code=500,
        content={"success": False, "error": "Internal server error", "detail": str(exc)},
    )
    # Ensure CORS headers are present on error responses so the browser
    # can read them instead of showing a generic CORS failure.
    origin = request.headers.get("origin", "*")
    response.headers["Access-Control-Allow-Origin"] = origin
    response.headers["Access-Control-Allow-Credentials"] = "false"
    return response


# ─── Health check ─────────────────────────────────────────────────────────────

@app.get("/health", tags=["System"])
async def health():
    return {"status": "ok", "app": settings.APP_NAME, "env": settings.APP_ENV}


# ─── API routes ───────────────────────────────────────────────────────────────

PREFIX = settings.API_PREFIX

app.include_router(auth.router, prefix=PREFIX)
app.include_router(chat.router, prefix=PREFIX)
app.include_router(analysis.router, prefix=PREFIX)
app.include_router(score.router, prefix=PREFIX)
app.include_router(quiz.router, prefix=PREFIX)
app.include_router(teaching.router, prefix=PREFIX)
app.include_router(user.router, prefix=PREFIX)
app.include_router(cognitive.router, prefix=PREFIX)
app.include_router(learning.router, prefix=PREFIX)
