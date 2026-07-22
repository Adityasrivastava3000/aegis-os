import time
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.state.state import AgentState
from app.workflows.langgraph_workflow import build_workflow

router = APIRouter(prefix="/api/v1/agents")
workflow = build_workflow()

class StartWorkflowRequest(BaseModel):
    case_id: str

@router.post("/start")
async def start_investigation(req: StartWorkflowRequest):
    try:
        initial_state = AgentState(case_id=req.case_id)
        # Execute LangGraph workflow synchronously
        final_state = workflow.invoke(initial_state)
        
        return {
            "case_id": final_state.get("case_id"),
            "status": final_state.get("status"),
            "risk_score": final_state.get("risk_score"),
            "report_url": final_state.get("report_url"),
            "timeline": final_state.get("timeline_events"),
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/status/{id}")
async def get_workflow_status(id: str):
    # Returns mock current active workflows status for verification/hackathon demo
    return {
        "case_id": id,
        "status": "CLOSED",
        "active_nodes": [],
        "completed": True,
    }

@router.get("/report/{id}")
async def get_investigation_report(id: str):
    return {
        "case_id": id,
        "report_url": f"https://worm-vault.aegis.gov.in/reports/{id}_brief.pdf",
        "status": "VERIFIED",
    }
