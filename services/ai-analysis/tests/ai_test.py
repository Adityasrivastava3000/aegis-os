import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health_check_metrics():
    # Verify metrics app routes
    response = client.get("/metrics")
    assert response.status_code == 200

def test_ocr_inference_pipeline():
    response = client.post("/api/v1/ai/ocr")
    assert response.status_code == 200
    
    data = response.json()
    assert "prediction" in data
    assert data["confidence"] == 0.98
    assert "Warrant" in data["prediction"]

def test_deepfake_inference_pipeline():
    response = client.post("/api/v1/ai/deepfake")
    assert response.status_code == 200
    
    data = response.json()
    assert data["prediction"] == "DEEPFAKE"
    assert data["confidence"] == 0.985

def test_embedding_generation():
    payload = {"text": "Aegis security check prompt."}
    response = client.post("/api/v1/ai/embedding", json=payload)
    assert response.status_code == 200
    
    data = response.json()
    assert "embedding" in data
    assert data["dimensions"] == 512
