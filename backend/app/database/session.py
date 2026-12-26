"""Database engine, session management, and connectivity checks."""

from typing import Dict, Generator, Optional

from sqlalchemy import create_engine, text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.core.config import get_settings

settings = get_settings()

engine = create_engine(
    settings.database_url,
    pool_pre_ping=True,
    future=True,
    connect_args={"connect_timeout": 3} if settings.database_url.startswith("postgresql") else {},
)

SessionLocal = sessionmaker(
    bind=engine,
    autoflush=False,
    autocommit=False,
    expire_on_commit=False,
    class_=Session,
)


class Base(DeclarativeBase):
    """Base declarative class for all SQLAlchemy ORM models."""


def get_db() -> Generator[Session, None, None]:
    """FastAPI dependency yielding a scoped database session."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def check_database_connection() -> Dict[str, Optional[str]]:
    """Verify real database connectivity via SELECT 1 without crashing the app."""
    backend_type = settings.database_url.split(":", 1)[0]
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        return {
            "status": "connected",
            "dialect": backend_type,
            "detail": "Database connection verified.",
        }
    except SQLAlchemyError as exc:
        # Avoid leaking credentials or full connection strings in API responses.
        raw_message = str(exc.__cause__ or exc).splitlines()[0]
        if settings.database_url and "@" in raw_message:
            raw_message = "Database authentication or host connection failed."
        return {
            "status": "unavailable",
            "dialect": backend_type,
            "detail": raw_message,
        }
