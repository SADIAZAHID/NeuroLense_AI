"""Thread-safe Ultralytics YOLO object detection service (CPU-first).

Model loading is intentionally separated from FastAPI request handlers so the
pretrained weights are loaded once per process and reused across requests.
"""

from __future__ import annotations

import importlib.util
import threading
import time
from pathlib import Path
from typing import Any, Dict, List, Tuple

from app.core.config import get_settings


class ModelUnavailableError(RuntimeError):
    """Raised when YOLO dependencies or model weights cannot be loaded."""


def _package_available(name: str) -> bool:
    return importlib.util.find_spec(name) is not None


class YOLODetectionService:
    """Lazy singleton wrapper around Ultralytics YOLO for CPU inference."""

    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._model: Any = None
        self._model_path: Path | None = None
        self._load_error: str | None = None

    @staticmethod
    def dependencies_installed() -> bool:
        """Return True when ultralytics, torch, cv2, and PIL are importable."""
        return all(
            _package_available(pkg) for pkg in ("ultralytics", "torch", "cv2", "PIL")
        )

    def _resolve_model_path(self) -> Path:
        settings = get_settings()
        raw_path = Path(settings.yolo_model_path)
        if not raw_path.is_absolute():
            backend_dir = Path(__file__).resolve().parents[3]
            raw_path = (backend_dir / raw_path).resolve()
        return raw_path

    def get_status(self) -> Dict[str, Any]:
        """Return honest service readiness without triggering a heavy model load."""
        settings = get_settings()
        model_path = self._resolve_model_path()
        deps_ok = self.dependencies_installed()
        file_exists = model_path.exists()
        loaded = self._model is not None

        if not deps_ok:
            status = "unavailable"
            detail = (
                "Computer vision dependencies (torch, ultralytics, opencv-python-headless, pillow) "
                "are not installed in backend/.venv."
            )
        elif self._load_error and not loaded:
            status = "unavailable"
            detail = self._load_error
        elif loaded:
            status = "ready"
            detail = f"YOLO model '{model_path.name}' is loaded in memory (CPU)."
        elif file_exists:
            status = "not_loaded"
            detail = (
                f"Weights found at {model_path.name}; model will load automatically on first detection."
            )
        else:
            status = "not_loaded"
            detail = (
                f"Dependencies installed. '{model_path.name}' will download to models/ on first detection."
            )

        return {
            "status": status,
            "dependencies_installed": deps_ok,
            "model_path": str(model_path),
            "model_name": model_path.name,
            "model_file_exists": file_exists,
            "model_loaded": loaded,
            "device": "cpu",
            "confidence_threshold": settings.yolo_confidence_threshold,
            "detail": detail,
        }

    def ensure_loaded(self) -> Any:
        """Load the YOLO model once (thread-safe) and return the model instance."""
        if self._model is not None:
            return self._model

        with self._lock:
            if self._model is not None:
                return self._model

            if not self.dependencies_installed():
                self._load_error = (
                    "Required CV packages are missing. Install torch (CPU), ultralytics, "
                    "opencv-python-headless, and pillow in backend/.venv."
                )
                raise ModelUnavailableError(self._load_error)

            model_path = self._resolve_model_path()
            model_path.parent.mkdir(parents=True, exist_ok=True)

            try:
                from ultralytics import YOLO

                # Passing a path inside models/ downloads weights there on first run if absent.
                model = YOLO(str(model_path))
                self._model = model
                self._model_path = model_path
                self._load_error = None
                return self._model
            except Exception as exc:  # pragma: no cover - defensive runtime guard
                self._load_error = f"Failed to load YOLO model '{model_path.name}': {exc}"
                raise ModelUnavailableError(self._load_error) from exc

    def detect(
        self,
        image_bgr: Any,
        confidence_threshold: float,
        imgsz: int = 640,
    ) -> Tuple[List[Dict[str, Any]], float, str]:
        """Run CPU YOLO inference on an OpenCV BGR numpy array.

        Returns: (raw_detections, inference_time_ms, model_name)
        """
        model = self.ensure_loaded()
        model_name = self._model_path.name if self._model_path else "yolov8n.pt"

        start = time.perf_counter()
        with self._lock:
            results = model.predict(
                source=image_bgr,
                conf=confidence_threshold,
                device="cpu",
                imgsz=imgsz,
                verbose=False,
            )
        elapsed_ms = (time.perf_counter() - start) * 1000.0

        detections: List[Dict[str, Any]] = []
        if results:
            result = results[0]
            names = result.names or {}
            boxes = result.boxes
            if boxes is not None and len(boxes) > 0:
                xyxy_list = boxes.xyxy.cpu().tolist()
                conf_list = boxes.conf.cpu().tolist()
                cls_list = boxes.cls.cpu().tolist()

                for coords, conf, cls_id_float in zip(xyxy_list, conf_list, cls_list):
                    cls_id = int(cls_id_float)
                    label = str(names.get(cls_id, f"class_{cls_id}"))
                    detections.append(
                        {
                            "class_id": cls_id,
                            "label": label,
                            "confidence": round(float(conf), 4),
                            "bbox": {
                                "x1": round(float(coords[0]), 1),
                                "y1": round(float(coords[1]), 1),
                                "x2": round(float(coords[2]), 1),
                                "y2": round(float(coords[3]), 1),
                            },
                        }
                    )

        # Sort highest confidence first for readable result tables.
        detections.sort(key=lambda item: item["confidence"], reverse=True)
        return detections, round(elapsed_ms, 1), model_name


detection_service = YOLODetectionService()
