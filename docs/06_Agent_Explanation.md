# 06. Agent Explanation: Cognitive Specialist Roles

This document describes the roles, state structures, input/output schemas, and decision-making processes of the autonomous agents inside the Aegis OS Orchestration Plane.

---

## 1. Multi-Agent Orchestration Flow

```
                     [ LangGraph Entry ]
                              │
                              ▼
                     [ Commander Agent ]
                              │
                              ▼
                    [ Supervisor Agent ]
                              │
         ┌────────────────────┼────────────────────┐
         ▼                    ▼                    ▼
  [ Evidence Agent ]   [ Graph Agent ]      [ Risk Agent ]
         │                    │                    │
         └────────────────────┼────────────────────┘
                              ▼
                     [ Report Agent ]
                              │
                              ▼
                  [ Notification Agent ]
```

---

## 2. Agent Catalog

### 2.1 Commander Agent
*   **Purpose**: Initial planning. Analyzes the case folder to determine what checks need to be run.
*   **Trigger**: Triggered on `case.created` events.
*   **Input**: JSON containing the case description and evidence attachments list.
*   **Output**: A list of tasks (e.g. `["RUN_SPEECH_CHECK", "RUN_GRAPH_PATH_CHECK"]`).
*   **Decision Process**: If the case contains audio attachments, the Commander schedules voice-cloning checks. If it contains transaction logs, it schedules graph path checks.

### 2.2 Supervisor Agent
*   **Purpose**: Task delegation and quality assurance. Coordinates specialist agent runs.
*   **Input**: Selected tasks and active workflow state.
*   **Output**: Delegate call triggers to target agents.
*   **Decision Process**: Loops through tasks and delegates them to the appropriate specialist agents. It blocks proceeding to report generation until all checks are complete.

### 2.3 Evidence Agent
*   **Purpose**: Validates files.
*   **Input**: File references and chunk hash markers.
*   **Output**: Classification probability scores (voice clone, deepfake, or fake document values).
*   **Decision Process**: Calls the PyTorch and LayoutLM inference endpoints in the AI Analysis service and records the results.

### 2.4 Graph Agent
*   **Purpose**: Evaluates network structures.
*   **Input**: Suspect phone numbers and accounts.
*   **Output**: Multi-hop connection count and community risks.
*   **Decision Process**: Queries the Go Graph Service via gRPC to fetch the shortest path to known fraud nodes.

### 2.5 Risk Agent
*   **Purpose**: Aggregates risk metrics.
*   **Input**: Evidence risk scores and graph connection counts.
*   **Output**: A composite risk score (0 to 100).
*   **Decision Process**: Applies weights to risk inputs (e.g. 40% evidence score, 60% graph risk) and determines if the total risk breaches the hold threshold.

### 2.6 Report Agent
*   **Purpose**: Document generation.
*   **Input**: Completed multi-agent risk log state.
*   **Output**: Formatted Markdown case summary.
*   **Decision Process**: Assembles agent findings and compiles a structured case report for court or bank review.

### 2.7 Notification Agent
*   **Purpose**: Real-time alerting.
*   **Input**: Approved report and risk flags.
*   **Output**: Pushes payload alerts to the Go Notification Service.
*   **Decision Process**: Transmits events to active WebSocket connections on the Investigator and Bank dashboards.
