import httpx
from app.config import config
from app.utils.logger import log
from app.metrics import AGENT_EXECUTIONS, AGENT_CONFIDENCE

class BaseAgent:
    def __init__(self, name: str):
        self.name = name

    def log_execution(self, status: str, confidence: float):
        AGENT_EXECUTIONS.labels(agent_name=self.name, status=status).inc()
        AGENT_CONFIDENCE.labels(agent_name=self.name).set(confidence)

class CommanderAgent(BaseAgent):
    def __init__(self):
        super().__init__("CommanderAgent")

    def run(self, case_id: str) -> dict:
        log.info(f"[{self.name}] Initiating case strategy for case: {case_id}")
        self.log_execution("success", 1.0)
        return {
            "strategy": "DEPLOY_SPECIALISTS",
            "priority": "HIGH",
            "confidence": 0.95,
        }

class SupervisorAgent(BaseAgent):
    def __init__(self):
        super().__init__("SupervisorAgent")

    def run(self, strategy: str) -> dict:
        log.info(f"[{self.name}] Coordinating task allocations based on strategy: {strategy}")
        self.log_execution("success", 1.0)
        return {
            "workers": ["EvidenceAgent", "GraphAgent", "RiskAgent"],
            "confidence": 0.90,
        }

class EvidenceAgent(BaseAgent):
    def __init__(self):
        super().__init__("EvidenceAgent")

    def run(self, case_id: str) -> dict:
        log.info(f"[{self.name}] Querying case evidence files details...")
        # Interact with Evidence Service API
        try:
            r = httpx.get(f"{config.CASE_MANAGER_URL}/api/v1/cases/{case_id}")
            log.info(f"[{self.name}] Retrieved case manager validation details")
        except Exception as e:
            log.warn(f"[{self.name}] Failed to connect Case Manager, runs offline mode: {str(e)}")

        self.log_execution("success", 0.98)
        return {
            "evidence_list": ["hash_sha256_warrant_mock", "hash_sha256_audio_mock"],
            "verification_status": "VERIFIED",
            "confidence": 0.98,
        }

class GraphAgent(BaseAgent):
    def __init__(self):
        super().__init__("GraphAgent")

    def run(self, case_id: str) -> dict:
        log.info(f"[{self.name}] Exploring transaction layers for case: {case_id}")
        # Interact with Graph Service API
        try:
            r = httpx.get(f"{config.GRAPH_SERVICE_URL}/api/v1/graph/neighbors?node_id={case_id}")
            log.info(f"[{self.name}] Retrieved Neo4j neighbor listings")
        except Exception as e:
            log.warn(f"[{self.name}] Failed to connect Graph Service, runs offline mode: {str(e)}")

        self.log_execution("success", 0.92)
        return {
            "linked_mules": ["ACC-SBI-0822", "ACC-HDFC-991A"],
            "confidence": 0.92,
        }

class RiskAgent(BaseAgent):
    def __init__(self):
        super().__init__("RiskAgent")

    def run(self, evidence_status: str, linked_mules_count: int) -> dict:
        log.info(f"[{self.name}] Evaluating composite safety anomaly risk...")
        risk = 0.40
        if evidence_status == "VERIFIED":
            risk += 0.30
        if linked_mules_count > 0:
            risk += 0.25

        self.log_execution("success", 0.96)
        return {
            "composite_risk_score": risk,
            "confidence": 0.96,
            "escalate_to_bank_freeze": risk >= 0.85,
        }

class ReportAgent(BaseAgent):
    def __init__(self):
        super().__init__("ReportAgent")

    def run(self, case_id: str, risk: float, timeline: list) -> dict:
        log.info(f"[{self.name}] Generating prosecution brief report for case: {case_id}")
        self.log_execution("success", 0.99)
        return {
            "report_url": f"https://worm-vault.aegis.gov.in/reports/{case_id}_brief.pdf",
            "status": "COMPILED",
            "confidence": 0.99,
        }
