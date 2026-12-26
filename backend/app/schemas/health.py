"""Pydantic schemas for health and service status responses."""

from typing import Dict, Optional

from pydantic import BaseModel, Field


class DatabaseHealth(BaseModel):
    """Status of the PostgreSQL / SQLAlchemy database connection."""

    status: str = Field(..., examples=["connected", "unavailable"])
    dialect: str = Field(..., examples=["postgresql+psycopg2"])
    detail: Optional[str] = None


class ServiceStatus(BaseModel):
    """Implementation and readiness state of a backend AI module."""

    status: str = Field(..., examples=["ready", "planned", "unconfigured"])
    phase: int
    provider: Optional[str] = None
    note: Optional[str] = None


class HealthResponse(BaseModel):
    """Response returned by GET /api/health."""

    status: str = Field(..., examples=["ok", "degraded"])
    app_name: str
    version: str
    environment: str
    timestamp: str
    database: DatabaseHealth
    services: Dict[str, ServiceStatus]
