"""Vision orchestration service: validation, decoding, annotation, and counts."""

from __future__ import annotations

import base64
import io
from collections import Counter
from pathlib import Path
from typing import Any, Dict, List, Tuple

from app.core.config import get_settings
from app.services.vision.detection_service import ModelUnavailableError, detection_service

ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}
ALLOWED_MIME_TYPES = {"image/jpeg", "image/jpg", "image/png", "image/webp"}
ALLOWED_PIL_FORMATS = {"JPEG", "PNG", "WEBP"}

# Crisp Vision Studio bounding-box palette (matches frontend design tokens).
BBOX_HEX_PALETTE = [
    "#8B5CF6",  # Lilac
    "#0EA5E9",  # Sky
    "#FB7185",  # Coral
    "#10B981",  # Mint
]


class VisionValidationError(ValueError):
    """Raised when an uploaded image fails security or format validation."""

    def __init__(self, message: str, status_code: int = 400) -> None:
        super().__init__(message)
        self.status_code = status_code


def _hex_to_bgr(hex_color: str) -> Tuple[int, int, int]:
    cleaned = hex_color.lstrip("#")
    r = int(cleaned[0:2], 16)
    g = int(cleaned[2:4], 16)
    b = int(cleaned[4:6], 16)
    return (b, g, r)


def _color_for_class(class_id: int) -> str:
    return BBOX_HEX_PALETTE[class_id % len(BBOX_HEX_PALETTE)]


def validate_and_decode_image(
    filename: str | None,
    content_type: str | None,
    payload: bytes,
) -> Tuple[Any, int, int]:
    """Validate upload metadata/signature/size and decode to an OpenCV BGR array."""
    settings = get_settings()
    max_bytes = settings.max_upload_size_mb * 1024 * 1024

    if not payload:
        raise VisionValidationError("Uploaded file is empty.", status_code=400)

    if len(payload) > max_bytes:
        raise VisionValidationError(
            f"Image exceeds the maximum allowed size of {settings.max_upload_size_mb} MB.",
            status_code=413,
        )

    suffix = Path(filename or "").suffix.lower()
    if suffix not in ALLOWED_EXTENSIONS:
        raise VisionValidationError(
            "Unsupported file extension. Allowed formats: JPG, JPEG, PNG, WEBP.",
            status_code=415,
        )

    normalized_mime = (content_type or "").split(";", 1)[0].strip().lower()
    if normalized_mime and normalized_mime not in ALLOWED_MIME_TYPES:
        raise VisionValidationError(
            f"Unsupported MIME type '{normalized_mime}'. Allowed types: JPEG, PNG, WEBP.",
            status_code=415,
        )

    if not detection_service.dependencies_installed():
        raise ModelUnavailableError(
            "Computer vision packages (torch, ultralytics, opencv-python-headless, pillow) "
            "are not yet installed in backend/.venv."
        )

    import cv2
    import numpy as np
    from PIL import Image, ImageOps, UnidentifiedImageError

    # Verify real image signature & structure via Pillow before running inference.
    try:
        with Image.open(io.BytesIO(payload)) as probe:
            img_format = (probe.format or "").upper()
            probe.verify()
        if img_format not in ALLOWED_PIL_FORMATS:
            raise VisionValidationError(
                "File content does not match an allowed image format (JPEG, PNG, WEBP).",
                status_code=415,
            )

        with Image.open(io.BytesIO(payload)) as img:
            img = ImageOps.exif_transpose(img).convert("RGB")
            width, height = img.size
            rgb_array = np.asarray(img)
    except VisionValidationError:
        raise
    except (UnidentifiedImageError, OSError, SyntaxError) as exc:
        raise VisionValidationError(
            "Uploaded file is not a valid or readable image.",
            status_code=400,
        ) from exc

    if width <= 0 or height <= 0:
        raise VisionValidationError("Image dimensions are invalid.", status_code=400)

    image_bgr = cv2.cvtColor(rgb_array, cv2.COLOR_RGB2BGR)
    return image_bgr, width, height


def annotate_image_base64(
    image_bgr: Any,
    detections: List[Dict[str, Any]],
) -> str:
    """Draw crisp bounding boxes and label pills onto a copy and encode as JPEG data URI."""
    import cv2

    annotated = image_bgr.copy()
    height, width = annotated.shape[:2]
    thickness = max(2, min(5, int(round(max(width, height) / 360))))
    font_scale = max(0.5, min(0.95, max(width, height) / 1400))
    font_thickness = max(1, thickness - 1)

    for det in detections:
        bbox = det["bbox"]
        x1, y1, x2, y2 = int(bbox["x1"]), int(bbox["y1"]), int(bbox["x2"]), int(bbox["y2"])
        x1 = max(0, min(x1, width - 1))
        y1 = max(0, min(y1, height - 1))
        x2 = max(0, min(x2, width - 1))
        y2 = max(0, min(y2, height - 1))

        color_bgr = _hex_to_bgr(det["color"])
        cv2.rectangle(annotated, (x1, y1), (x2, y2), color_bgr, thickness, cv2.LINE_AA)

        caption = f"{det['label']} {det['confidence'] * 100:.0f}%"
        (text_w, text_h), baseline = cv2.getTextSize(
            caption, cv2.FONT_HERSHEY_SIMPLEX, font_scale, font_thickness
        )
        pad_x, pad_y = 6, 4
        pill_top = y1 - text_h - baseline - pad_y * 2
        if pill_top < 0:
            pill_top = y1
        pill_bottom = min(height - 1, pill_top + text_h + baseline + pad_y * 2)
        pill_right = min(width - 1, x1 + text_w + pad_x * 2)

        cv2.rectangle(annotated, (x1, pill_top), (pill_right, pill_bottom), color_bgr, -1)
        cv2.putText(
            annotated,
            caption,
            (x1 + pad_x, pill_bottom - baseline - pad_y),
            cv2.FONT_HERSHEY_SIMPLEX,
            font_scale,
            (255, 255, 255),
            font_thickness,
            cv2.LINE_AA,
        )

    ok, encoded = cv2.imencode(".jpg", annotated, [int(cv2.IMWRITE_JPEG_QUALITY), 88])
    if not ok:
        raise RuntimeError("Failed to encode annotated detection image.")

    b64 = base64.b64encode(encoded.tobytes()).decode("ascii")
    return f"data:image/jpeg;base64,{b64}"


def run_object_detection(
    filename: str | None,
    content_type: str | None,
    payload: bytes,
    confidence_threshold: float | None = None,
    include_annotated: bool = True,
) -> Dict[str, Any]:
    """Validate an uploaded image/frame, run YOLO inference, and return structured results."""
    settings = get_settings()
    conf = settings.yolo_confidence_threshold if confidence_threshold is None else confidence_threshold

    image_bgr, width, height = validate_and_decode_image(filename, content_type, payload)

    raw_detections, inference_ms, model_name = detection_service.detect(
        image_bgr=image_bgr,
        confidence_threshold=conf,
        imgsz=640,
    )

    colored_detections: List[Dict[str, Any]] = []
    counts: Counter[str] = Counter()
    for det in raw_detections:
        colored = {
            **det,
            "color": _color_for_class(det["class_id"]),
        }
        colored_detections.append(colored)
        counts[det["label"]] += 1

    sorted_counts = dict(counts.most_common())
    annotated_b64 = annotate_image_base64(image_bgr, colored_detections) if include_annotated else None

    return {
        "model_name": model_name,
        "device": "cpu",
        "inference_time_ms": inference_ms,
        "image": {"width": width, "height": height},
        "confidence_threshold": round(float(conf), 2),
        "total_objects": len(colored_detections),
        "object_counts": sorted_counts,
        "detections": colored_detections,
        "annotated_image_base64": annotated_b64,
    }
