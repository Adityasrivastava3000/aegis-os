import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.state.state import AgentState
from app.workflows.langgraph_workflow import build_workflow

client = TestClient(app)
workflow = build_workflow()

def test_prometheus_metrics_route():
    response = client.get("/metrics")
    assert response.status_code == 200

def test_langgraph_workflow_execution():
    initial_state = AgentState(case_id="7a9b1c2d-3e4f-4a9b-8c7d-6e5f4a3b2c1d")
    final_state = workflow.invoke(initial_state)
    
    assert final_state.get("status") == "CLOSED"
    assert len(final_state.get("evidence_list")) == 2
    assert final_state.get("risk_score") >= 0.70
    assert final_state.get("report_url").endswith("_brief.pdf")
    assert len(final_state.get("timeline_events")) > 0

def test_start_agent_rest_api():
    payload = {"case_id": "7a9b1c2d-3e4f-4a9b-8c7d-6e5f4a3b2c1d"}
    response = client.post("/api/v1/agents/start", json=payload)
    assert response.status_code == 200
    
    data = response.json()
    assert data["case_id"] == "7a9b1c2d-3e4f-4a9b-8c7d-6e5f4a3b2c1d"
    assert data["status"] == "CLOSED"
    assert "brief.pdf" in data["report_url"]
