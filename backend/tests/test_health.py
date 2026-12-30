"""Phase 1 tests for the FastAPI health check and root endpoints."""

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_root_endpoint() -> None:
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["app"] == "NeuroLens AI"
    assert data["health"] == "/api/health"


def test_health_endpoint_structure() -> None:
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()

    assert data["status"] in {"ok", "degraded"}
    assert data["app_name"] == "NeuroLens AI"
    assert "timestamp" in data
    assert "database" in data
    assert data["database"]["status"] in {"connected", "unavailable"}
    assert "services" in data
    assert data["services"]["api"]["status"] == "ready"
    assert data["services"]["vision_detection"]["status"] in {"ready", "unavailable"}
    assert data["services"]["visual_intelligence"]["status"] == "planned"
