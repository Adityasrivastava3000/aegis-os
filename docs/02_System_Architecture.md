# 02. System Architecture: Aegis OS

Aegis OS utilizes a modular, distributed microservices architecture to ensure high throughput, fault tolerance, and independent scalability of intensive AI pipelines and transactional database managers.

---

## 1. Overall System Architecture

The platform is split into a **Go-based Transactional Plane** (for fast, safe database updates) and a **Python-based Cognitive Plane** (for deep learning pipelines, OCR, and LangGraph workflow orchestration).

```mermaid
graph TD
    Client[Citizen / Police Client] -->|HTTPS / WSS| Gateway[Go Ingress API Gateway]
    Gateway -->|JWT Auth Validation| Keycloak[Keycloak IAM]
    Gateway -->|gRPC| CaseManager[Go Case Manager Service]
    Gateway -->|gRPC| EvidenceVault[Go Evidence Vault Service]
    Gateway -->|gRPC| GraphService[Go Graph Syncer Service]
    Gateway -->|gRPC| BankService[Go Bank Integration Service]
    
    CaseManager -->|Kafka Events| Kafka[Apache Kafka Queue]
    EvidenceVault -->|Kafka Events| Kafka
    GraphService -->|Syncs| Neo4j[(Neo4j Graph Database)]
    
    Kafka -->|Triggers analysis| AIService[Python FastAPI AI Inference Service]
    Kafka -->|Triggers agents| AgentOrch[Python FastAPI Agent Orchestrator]
    
    AgentOrch -->|Invokes specialists| LangGraph[LangGraph Engine]
    AIService -->|Vector embeddings| Qdrant[(Qdrant Vector DB)]
    CaseManager -->|Relational Logs| Postgres[(PostgreSQL / TimescaleDB)]
```

---

## 2. Microservice Directory
*   **Go Ingress Gateway**: Single entry point. Enforces custom token-bucket rate limiters and delegates requests to internal services via gRPC.
*   **Go Case Manager**: Core database controller managing the complaint lifecycles.
*   **Go Evidence Vault**: Manages chunk-based, multi-part cryptographic evidence uploads.
*   **Go Graph Syncer**: Consumes transaction events and builds real-time financial association maps in Neo4j.
*   **Go Bank Service**: Communicates with national NPCI holds registry gateways.
*   **Python AI Inference Service**: Wraps local PyTorch speech spectrogram models and DBNet OCR models.
*   **Python Agent Orchestrator**: Coordinates multi-agent reasoning paths.

---

## 3. Communication Protocols

| Interface Pattern | Technology | Purpose |
| :--- | :--- | :--- |
| **Ingress Communication** | HTTP / JSON & WebSockets | Client-to-Gateway web APIs and live pushes. |
| **Inter-Service Communication** | gRPC (Protocol Buffers) | High-speed, typed, low-latency synchronous APIs. |
| **Event-Driven Communication** | Apache Kafka | Asynchronous event propagation (e.g. `case.created`). |

---

## 4. Architectural Design Rationale

### Why Microservices?
1.  **Heterogeneous Tech Stack**: Go is excellent for fast API routing and web servers, while Python is the standard for AI workloads.
2.  **Resource Isolation**: High CPU/GPU demand for video deepfake detection does not freeze regular case-creation endpoints.
3.  **Horizontal Scale**: If call volumes surge, we can spin up 10 extra AI Inference instances without duplicating database connection footprints.

### Advantages
*   **Decoupled Failure**: A crash in the deepfake analyzer doesn't prevent citizens from creating new tickets.
*   **Developer Agility**: Teams can update the bank hold routes without modifying any AI models.

### Disadvantages
*   **Deployment Overhead**: Requires orchestration (Kubernetes, Docker Compose).
*   **Distributed Tracing**: Debugging requests across 6 services requires OpenTelemetry and Jaeger.

---

## 5. Scalability & Fault Tolerance

### Scalability
*   **Database Partitioning**: TimescaleDB splits case logs by day, maintaining high query speeds.
*   **Vector Search**: Qdrant executes fast cosine similarity searches on 512-dimension document embeddings.
*   **Event Consumers**: Kafka consumer groups dynamically share transaction workloads.

### Fault Tolerance
*   **Saga Orchestration Pattern**: If a bank hold fails, compensation actions release matching database flags.
*   **Redis Caching**: Caches authorization tokens and common lookups to bypass Postgres during surges.
*   **Circuit Breakers**: Backoff configurations prevent cascade failures.

---

## 6. End-to-End Request/Response Lifecycle

```mermaid
sequenceDiagram
    autonumber
    Citizen->>Gateway: POST /api/v1/complaints/submit
    Gateway->>Keycloak: Validate Session JWT
    Keycloak-->>Gateway: Claims Approved (Citizen Role)
    Gateway->>CaseManager: CreateCaseRequest (gRPC)
    CaseManager->>Postgres: INSERT INTO cases VALUES (...)
    Postgres-->>CaseManager: Case Saved (ID: 4481)
    CaseManager->>Kafka: Publish Event "case.created"
    CaseManager-->>Gateway: CreateCaseResponse (ID: 4481)
    Gateway-->>Citizen: 201 Created (ID: 4481)
```
