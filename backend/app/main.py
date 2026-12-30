"""NeuroLens AI — FastAPI Application Entrypoint (Phase 1)."""

from contextlib import asynccontextmanager
from typing import AsyncGenerator

from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.routes import health, vision
from app.core.config import get_settings


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncGenerator[None, None]:
    """Startup/shutdown lifecycle hook.

    Model loading will be registered here in later phases so models are loaded
    once per process rather than on every request.
    """
    yield


def create_app() -> FastAPI:
    """Create and configure the FastAPI application instance."""
    settings = get_settings()

    application = FastAPI(
        title=settings.app_name,
        description="Multimodal AI Vision & Intelligence Assistant — Backend API",
        version=settings.app_version,
        docs_url="/docs",
        redoc_url="/redoc",
        lifespan=lifespan,
    )

    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # Register routers (additional routers added in Phases 3-7).
    application.include_router(health.router, prefix=settings.api_prefix)
    application.include_router(vision.router, prefix=settings.api_prefix)

    @application.get("/", tags=["Root"])
    def root() -> dict[str, str]:
        return {
            "app": settings.app_name,
            "tagline": "See More. Understand More. Do More.",
            "version": settings.app_version,
            "health": f"{settings.api_prefix}/health",
            "docs": "/docs",
        }

    @application.exception_handler(Exception)
    async def unhandled_exception_handler(_request: Request, exc: Exception) -> JSONResponse:
        # Never leak stack traces or secrets in production responses.
        detail = str(exc) if settings.debug else "An unexpected internal server error occurred."
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={"detail": detail},
        )

    return application


app = create_app()
