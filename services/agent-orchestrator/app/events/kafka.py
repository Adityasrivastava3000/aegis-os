import json
import threading
import time
from kafka import KafkaConsumer, KafkaProducer
from app.config import config
from app.utils.logger import log
from app.state.state import AgentState
from app.workflows.langgraph_workflow import build_workflow

class KafkaAgentSync:
    def __init__(self):
        self.brokers = config.KAFKA_BROKERS
        self.consumer = None
        self.producer = None
        self.workflow = build_workflow()

    def start(self):
        try:
            self.producer = KafkaProducer(
                bootstrap_servers=self.brokers,
                value_serializer=lambda v: json.dumps(v).encode("utf-8")
            )
            self.consumer = KafkaConsumer(
                "scam.case.status",
                bootstrap_servers=self.brokers,
                group_id="aegis-orchestrator-group",
                value_deserializer=lambda x: json.loads(x.decode("utf-8"))
            )
            threading.Thread(target=self._consume_loop, daemon=True).start()
            log.info("Kafka Producer and Consumer initialized in Agent Orchestrator")
        except Exception as e:
            log.warn(f"Failed to connect to Kafka brokers at {self.brokers}: {str(e)}")

    def _consume_loop(self):
        for msg in self.consumer:
            event = msg.value
            event_type = event.get("event_type")
            
            if event_type == "case.created":
                data = event.get("data", {})
                case_id = data.get("case_id")
                log.info(f"[Orchestrator] Spawning LangGraph workflow for case: {case_id}")
                
                # Execute LangGraph workflow
                initial_state = AgentState(case_id=case_id)
                final_state = self.workflow.invoke(initial_state)
                
                log.info(f"[Orchestrator] Workflow completed for case: {case_id} (Status: {final_state.get('status')})")
                self._publish_event("investigation.completed", {
                    "case_id": case_id,
                    "risk_score": final_state.get("risk_score"),
                    "report_url": final_state.get("report_url"),
                })

    def _publish_event(self, event_type: str, data: dict):
        if self.producer is None:
            return
        payload = {
            "event_id": "MOCK_AGENT_EVENT_ID",
            "event_type": event_type,
            "timestamp": time.time(),
            "data": data,
        }
        self.producer.send("scam.agent.status", value=payload)
        log.info(f"Agent Orchestrator published event: {event_type}")
