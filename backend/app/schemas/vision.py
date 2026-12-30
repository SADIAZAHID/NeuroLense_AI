"""Pydantic schemas for Vision Studio object detection endpoints."""

from typing import Dict, List, Optional

from pydantic import BaseModel, Field


class BoundingBox(BaseModel):
    """Pixel coordinates of a detected object bounding box."""

    x1: float = Field(..., description="Left edge in pixels")
    y1: float = Field(..., description="Top edge in pixels")
    x2: float = Field(..., description="Right edge in pixels")
    y2: float = Field(..., description="Bottom edge in pixels")


class DetectionItem(BaseModel):
    """A single object detected by the YOLO model."""

    class_id: int
    label: str
    confidence: float = Field(..., ge=0.0, le=1.0)
    bbox: BoundingBox
    color: str = Field(..., description="Hex color assigned to this class")


class ImageDimensions(BaseModel):
    """Dimensions of the analysed image in pixels."""

    width: int
    height: int


class DetectionResponse(BaseModel):
    """Structured result returned by POST /api/vision/detect."""

    model_name: str
    device: str
    inference_time_ms: float
    image: ImageDimensions
    confidence_threshold: float
    total_objects: int
    object_counts: Dict[str, int]
    detections: List[DetectionItem]
    annotated_image_base64: Optional[str] = None


class VisionStatusResponse(BaseModel):
    """Honest runtime status of the YOLO detection service."""

    status: str = Field(..., examples=["ready", "not_loaded", "unavailable"])
    dependencies_installed: bool
    model_path: str
    model_name: str
    model_file_exists: bool
    model_loaded: bool
    device: str
    confidence_threshold: float
    detail: str
