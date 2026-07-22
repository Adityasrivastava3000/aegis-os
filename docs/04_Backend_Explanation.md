# 04. Backend Explanation: Service Catalog

This document details the purpose, architecture, APIs, and folder structures of all Aegis OS backend microservices.

---

## 1. Go API Gateway (`services/gateway`)
*   **Purpose**: Serving as the unified entry point for all external client traffic.
*   **Responsibilities**: Keycloak JWT validation, token-bucket rate limiting, gRPC forwarding.
*   **Folder Structure**:
    *   `middleware/`: Correlation ID injector, JWT validator.
    *   `router/`: Gin engine setup.
    *   `internal/grpc/`: gRPC client handlers mapping routes to internal services.
*   **APIs**:
    *   `POST /api/v1/auth/login`: Session generation.
    *   `POST /api/v1/complaints/submit`: Complaint intake.
*   **Dependencies**: Gin, Keycloak API, Redis.

---

## 2. Go Case Manager Service (`services/case-manager`)
*   **Purpose**: Manages database complaint registers.
*   **Responsibilities**: Validates complaint parameters and updates case statuses.
*   **Database Tables**: `cases`, `complaints`.
*   **APIs (gRPC)**:
    *   `CreateCase`: Inserts a complaint records and returns a unique case UUID.
    *   `UpdateCaseStatus`: Modifies workflow stages.
*   **Kafka Topics Published**: `case.created`, `case.updated`.
*   **Database**: PostgreSQL / TimescaleDB.

---

## 3. Go Evidence Service (`services/evidence-service`)
*   **Purpose**: Cryptographic vault for case attachments.
*   **Responsibilities**: Chunk-based reassembly, AES-256 encryption, MinIO object uploads.
*   **Database Tables**: `evidence_metadata`, `chain_of_custody_logs`.
*   **APIs (gRPC)**:
    *   `UploadChunk`: Buffers binary blocks.
    *   `FinalizeUpload`: Assembles chunks, calculates SHA-256 hash, and saves the file.
*   **Kafka Topics Published**: `evidence.hash.generated`.
*   **Storage**: MinIO WORM (Write Once Read Many).

---

## 4. Go Graph Service (`services/graph-service`)
*   **Purpose**: Synchronizes suspect records into Neo4j graph nodes.
*   **Responsibilities**: Subscribes to transaction topics, runs Cypher path searches, and flags fraud rings.
*   **APIs (gRPC)**:
    *   `GetShortestPath`: Calculates links between accounts.
    *   `GetCommunityRisk`: Measures node density clusters.
*   **Kafka Topics Subscribed**: `transaction.committed`.
*   **Database**: Neo4j.

---

## 5. Go Bank Service (`services/bank-service`)
*   **Purpose**: Interface layer to partner banking APIs.
*   **Responsibilities**: Resolves account freeze actions and manages funds hold statuses.
*   **Database Tables**: `bank_holds_registry`.
*   **APIs (gRPC)**:
    *   `RequestHold`: Places emergency holds.
    *   `ReleaseHold`: Clears holds after validation.
*   **Communication**: Integrates with NPCI registry mocks and Postgres registries.

---

## 6. Go Notification Service (`services/notification-service`)
*   **Purpose**: Real-time event broadcasting to client portals.
*   **Responsibilities**: Manages active WebSocket clients and broadcasts risk warnings.
*   **APIs**:
    *   `GET /ws/connect`: Upgrades connections to WebSocket.
*   **Kafka Topics Subscribed**: `notification.broadcast`.

---

## 7. Python AI Analysis Service (`services/ai-analysis`)
*   **Purpose**: High-performance multi-modal neural network processing.
*   **Responsibilities**: Evaluates voice clones, deepfake videos, and checks seals using OCR.
*   **APIs (REST)**:
    *   `POST /api/v1/ai/analyze/audio`: Mel-spectrogram voice classification.
    *   `POST /api/v1/ai/analyze/ocr`: DBNet warrant validation.
*   **Kafka Topics Subscribed**: `evidence.hash.generated`.
*   **Database**: Qdrant (stores document vector embeddings).

---

## 8. Python Agent Orchestrator (`services/agent-orchestrator`)
*   **Purpose**: Manages multi-agent consensus workflows.
*   **Responsibilities**: Orchestrates specialist agents through LangGraph state machines.
*   **APIs (REST)**:
    *   `POST /api/v1/agents/consensus`: Triggers the LangGraph specialists flow.
*   **Dependencies**: LangGraph, FastAPI, Kafka.
