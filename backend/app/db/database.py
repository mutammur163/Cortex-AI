from urllib.parse import urlparse, unquote

from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker
from sqlalchemy.orm import DeclarativeBase

from app.config import settings

# ── Parse DATABASE_URL to extract host (strips IPv6 brackets) ──────────────
_raw = settings.DATABASE_URL.replace("postgresql+asyncpg://", "postgresql://")
_p   = urlparse(_raw)

_host     = _p.hostname or "localhost"   # urlparse strips [] from IPv6
_port     = _p.port or 5432
_user     = _p.username or "postgres"
_password = unquote(_p.password or "")
_database = _p.path.lstrip("/") or "postgres"

engine = create_async_engine(
    # minimal placeholder URL — real params come from connect_args
    f"postgresql+asyncpg://{_user}:placeholder@127.0.0.1:{_port}/{_database}",
    echo=settings.DEBUG,
    pool_size=5,
    max_overflow=10,
    pool_pre_ping=True,
    connect_args={
        "host":     _host,
        "port":     _port,
        "user":     _user,
        "password": _password,
        "database": _database,
        "ssl":      "require",
    },
)

AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autoflush=False,
    autocommit=False,
)


class Base(DeclarativeBase):
    """Shared declarative base for all ORM models."""
    pass


async def get_db() -> AsyncSession:
    """FastAPI dependency — yields an async DB session per request."""
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()


async def create_tables() -> None:
    """Create all tables on startup (use Alembic for production migrations)."""
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
