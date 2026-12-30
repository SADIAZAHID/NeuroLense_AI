"""Phase 2 tests for Vision Studio endpoints and upload validation."""

import io

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_vision_status_endpoint() -> None:
    response = client.get("/api/vision/status")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] in {"ready", "not_loaded", "unavailable"}
    assert "model_name" in data
    assert data["device"] == "cpu"
    assert isinstance(data["dependencies_installed"], bool)


def test_detect_rejects_empty_file() -> None:
    response = client.post(
        "/api/vision/detect",
        files={"file": ("empty.jpg", io.BytesIO(b""), "image/jpeg")},
    )
    assert response.status_code == 400
    assert "empty" in response.json()["detail"].lower()


def test_detect_rejects_unsupported_extension() -> None:
    response = client.post(
        "/api/vision/detect",
        files={"file": ("notes.txt", io.BytesIO(b"hello world"), "text/plain")},
    )
    assert response.status_code == 415
    assert "extension" in response.json()["detail"].lower()


def test_detect_rejects_invalid_image_signature() -> None:
    response = client.post(
        "/api/vision/detect",
        files={"file": ("fake.png", io.BytesIO(b"not-a-real-png"), "image/png")},
    )
    assert response.status_code in {400, 415, 503}


def test_detect_rejects_invalid_confidence() -> None:
    response = client.post(
        "/api/vision/detect",
        files={"file": ("sample.jpg", io.BytesIO(b"abc"), "image/jpeg")},
        data={"confidence": "1.5"},
    )
    assert response.status_code == 422
