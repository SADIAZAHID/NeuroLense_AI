"""Health check endpoint reporting real backend, database, and module status."""

from datetime import datetime, timezone

from fastapi import APIRouter

from app.core.config import get_settings
from app.database.session import check_database_connection
from app.schemas.health import DatabaseHealth, HealthResponse, ServiceStatus
from app.services.vision.detection_service import detection_service

router = APIRouter(tags=["Health"])


@router.get("/health", response_model=HealthResponse, summary="Check backend and dependency status")
def get_health() -> HealthResponse:
    """Return live backend status, database reachability, and phase readiness."""
    settings = get_settings()
    db_info = check_database_connection()
    db_connected = db_info["status"] == "connected"

    vision_info = detection_service.get_status()
    vision_health_status = "ready" if vision_info["dependencies_installed"] else "unavailable"

    services = {
        "api": ServiceStatus(
            status="ready",
            phase=1,
            provider="FastAPI",
            note="Core API server is running.",
        ),
        "vision_detection": ServiceStatus(
            status=vision_health_status,
            phase=2,
            provider=f"Ultralytics YOLO ({vision_info['model_name']}, CPU)",
            note=vision_info["detail"],
        ),
        "visual_intelligence": ServiceStatus(
            status="planned",
            phase=3,
            provider=settings.llm_provider if settings.llm_provider != "none" else "Not configured",
            note=(
                f"Provider '{settings.llm_provider}' key configured; endpoint planned for Phase 3."
                if settings.llm_configured
                else "Scheduled for Phase 3."
            ),
        ),
        "ai_chat": ServiceStatus(
            status="planned",
            phase=4,
            provider=settings.llm_provider if settings.llm_provider != "none" else "Not configured",
            note=(
                f"Provider '{settings.llm_provider}' key configured; endpoint planned for Phase 4."
                if settings.llm_configured
                else "Scheduled for Phase 4."
            ),
        ),
        "speech": ServiceStatus(
            status="planned",
            phase=5,
            provider=f"Whisper ({settings.whisper_model_size}, {settings.whisper_device})",
            note="Scheduled for Phase 5.",
        ),
        "documents_ocr": ServiceStatus(
            status="planned",
            phase=6,
            provider=f"PaddleOCR ({settings.ocr_lang})",
            note="Scheduled for Phase 6.",
        ),
        "history_auth": ServiceStatus(
            status="planned",
            phase=7,
            provider="SQLAlchemy + PostgreSQL + JWT",
            note="ORM models scaffolded; routes scheduled for Phase 7.",
        ),
    }

    overall_status = "ok" if db_connected else "degraded"

    return HealthResponse(
        status=overall_status,
        app_name=settings.app_name,
        version=settings.app_version,
        environment=settings.app_env,
        timestamp=datetime.now(timezone.utc).isoformat(),
        database=DatabaseHealth(**db_info),
        services=services,
    )
