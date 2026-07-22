# System Architecture Specification: Aegis OS

This document details the architectural layout, service boundaries, communication protocols, fault tolerance, and scalability mechanisms of Aegis OS.

---

## 1. High-Level Architecture Overview

Aegis OS is partitioned into two distinct operational planes:
1. **Transactional & Ingress Plane (Go)**: High-speed API Gateway, Case Manager, Evidence Vault, Graph Syncer, and Bank Integrations. Built using Go for lightweight, concurrent execution.
2. **Cognitive & Orchestration Plane (Python)**: Multi-Modal AI Inference Service (PyTorch, DBNet) and Agent Orchestrator (FastAPI, LangGraph). Dedicated to intensive neural processing and agent reasoning workflows.

```mermaid
graph TD
    Client[Citizen / Police / Bank Portals] -->|HTTP REST / WebSocket| Gateway[Go Ingress Gateway]
    Gateway -->|JWT Validation| Keycloak[Keycloak IAM]
    Gateway -->|gRPC| CaseManager[Go Case Manager Service]
    Gateway -->|gRPC| EvidenceService[Go Evidence Vault Service]
    Gateway -->|gRPC| GraphService[Go Graph Syncer Service]
    Gateway -->|gRPC| BankService[Go Bank Integration Service]

    CaseManager -->|Kafka Events| Kafka[Apache Kafka Broker]
    EvidenceService -->|Kafka Events| Kafka
    
    Kafka -->|Analysis Jobs| AIService[Python AI Analysis Service]
    Kafka -->|Agent Workflows| AgentOrch[Python Agent Orchestrator]

    GraphService -->|Cypher Queries| Neo4j[(Neo4j Graph Database)]
    AIService -->|Vector Search| Qdrant[(Qdrant Vector Store)]
    CaseManager -->|Relational Data| PostgreSQL[(PostgreSQL / TimescaleDB)]
    Gateway -->|Cache & Rate Limit| Redis[(Redis Cache)]
```

---

## 2. Microservice Roster

| Microservice | Language | Primary Responsibilities | Storage / Layer |
| :--- | :--- | :--- | :--- |
| **Ingress Gateway** | Go (Gin) | Auth middleware, rate limiting, request forwarding | Redis |
| **Case Manager** | Go | Case lifecycle, complaint intake, workflow state updates | PostgreSQL |
| **Evidence Vault** | Go | Chunked file reassembly, AES-256 encryption, hashing | MinIO (WORM) |
| **Graph Syncer** | Go | Kafka consumer, Neo4j graph indexing, path tracing | Neo4j |
| **Bank Service** | Go | Banking holds registry, account lock requests | PostgreSQL / NPCI |
| **Notification Hub** | Go | Real-time WebSocket event broadcasting to client apps | WebSockets |
| **AI Inference** | Python (FastAPI) | Voice clone detection, OCR warrant validation | PyTorch / Qdrant |
| **Agent Orchestrator** | Python (FastAPI) | LangGraph multi-agent consensus & case report compiles | LangGraph |

---

## 3. Communication Protocols

* **gRPC (HTTP/2 + Protobuf)**: Low-latency synchronous communication between the Gateway and internal Go services.
* **Apache Kafka**: Asynchronous event publishing (e.g. `case.created`, `evidence.hash.generated`, `ai.analysis.complete`).
* **WebSockets**: Real-time push updates to client web dashboards for active alerts and status changes.
* **REST APIs**: Standard HTTP/JSON interfaces exposed to external frontend clients.

---

## 4. Fault Tolerance & Resiliency Patterns

1. **Saga Orchestration Pattern**: Handles cross-service workflows. If a downstream bank lock fails, compensating events update the case state and release locks.
2. **Circuit Breakers**: Backoff logic prevents cascading failures if a downstream microservice is overloaded.
3. **Redis Rate Limiting**: Token-bucket rate limiters protect the API Gateway against Denial-of-Service attacks.
4. **Database Replication**: TimescaleDB and Neo4j operate with failover clusters for zero data loss.
