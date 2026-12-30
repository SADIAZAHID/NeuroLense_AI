"""Vision Studio API router: YOLO status and real object detection."""

from typing import Optional

from fastapi import APIRouter, File, Form, HTTPException, UploadFile, status

from app.schemas.vision import DetectionResponse, VisionStatusResponse
from app.services.vision.detection_service import ModelUnavailableError, detection_service
from app.services.vision.vision_service import VisionValidationError, run_object_detection

router = APIRouter(prefix="/vision", tags=["Vision"])


@router.get(
    "/status",
    response_model=VisionStatusResponse,
    summary="Check YOLO object detection readiness",
)
def get_vision_status() -> VisionStatusResponse:
    """Return live dependency and model readiness for Vision Studio."""
    return VisionStatusResponse(**detection_service.get_status())


@router.post(
    "/detect",
    response_model=DetectionResponse,
    summary="Run YOLO object detection on an uploaded image or webcam frame",
)
async def detect_objects(
    file: UploadFile = File(..., description="Image file (JPG, PNG, or WEBP)"),
    confidence: Optional[float] = Form(
        default=None,
        ge=0.05,
        le=0.95,
        description="Optional confidence threshold override (0.05 to 0.95).",
    ),
    include_annotated: bool = Form(
        default=True,
        description="Include annotated JPEG data URI with bounding boxes.",
    ),
) -> DetectionResponse:
    """Validate an uploaded image or frame and return real YOLO object detections."""
    payload = await file.read()
    try:
        result = run_object_detection(
            filename=file.filename,
            content_type=file.content_type,
            payload=payload,
            confidence_threshold=confidence,
            include_annotated=include_annotated,
        )
        return DetectionResponse(**result)
    except VisionValidationError as exc:
        raise HTTPException(status_code=exc.status_code, detail=str(exc)) from exc
    except ModelUnavailableError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        ) from exc
