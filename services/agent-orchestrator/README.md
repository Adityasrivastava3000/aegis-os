# Aegis OS: Multi-Agent Orchestrator

This Python microservice coordinates autonomous AI agents utilizing **LangGraph** workflow state machines. It consumes case registration events from Kafka, structures investigation workflows, delegates analytical checks to downstream microservices, compiles reports, and publishes updates.

---

## 1. Development & Dependencies
* **Core Framework**: LangGraph & LangChain-Core (Python 3.12)
* **API Framework**: FastAPI
* **Messaging**: Kafka (group consumer and state producer)
* **Metrics**: Prometheus & OpenTelemetry.

---

## 2. LangGraph Workflow Flowchart
```
  [Planner Node]
         │
         ▼
 [Delegator Node]
         │
         ▼
[Evidence analysis]
         │
         ▼
 [Graph analysis]
         │
         ▼
 [Risk analysis]
         │
         ▼
[Report generation]
         │
         ▼
       [END]
```

---

## 3. REST API Interface
Default local port: `8085` (metrics on path `/metrics`):
* `POST /api/v1/agents/start`: Initiates a LangGraph investigation workflow for a target case UUID.
* `GET /api/v1/agents/status/:id`: Returns current active node updates.
* `GET /api/v1/agents/report/:id`: Fetches the final generated briefing PDF URL.

---

## 4. Local Execution

### Step 1: Initialize Python environment
```bash
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### Step 2: Start local execution
```bash
uvicorn app.main:app --host 0.0.0.0 --port 8085 --reload
```
