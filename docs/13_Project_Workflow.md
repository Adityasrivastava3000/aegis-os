# 13. Project Workflow: Sequence & Events

This document details the complete end-to-end event sequence and system interactions inside Aegis OS.

---

## 1. Sequence Map: Submit Complaint & AI Inference

Below is the complete sequence map when a citizen files a complaint containing document and voice evidence.

```mermaid
sequenceDiagram
    autonumber
    actor Citizen as Citizen Client
    participant Gateway as Ingress Gateway
    participant Case as Case Manager
    participant Vault as Evidence Vault
    participant Kafka as Kafka Queue
    participant AI as AI Service
    participant Graph as Graph Service
    participant Bank as Bank Service
    participant Ws as Notification Hub
    actor Investigator as Police Console

    Citizen->>Gateway: POST /api/v1/complaints/submit (Auth)
    Gateway-->>Citizen: 201 Created (Case UUID: 4481)
    
    Citizen->>Gateway: POST /api/v1/evidence/upload/chunk
    Gateway->>Vault: UploadChunk (gRPC)
    Vault-->>Citizen: 200 OK (Chunk Ack)

    Citizen->>Gateway: POST /api/v1/evidence/upload/finalize
    Gateway->>Vault: FinalizeUpload (gRPC)
    Vault->>Kafka: Publish Event "evidence.hash.generated"
    Vault-->>Citizen: 201 Created (Evidence Saved)

    par Parallel AI and Graph Analysis
        Kafka->>AI: Trigger AI Multi-Modal Inference
        AI->>AI: Convert Audio to Spectrogram
        AI->>AI: Extract warrant layout via DBNet
        AI->>Kafka: Publish Event "ai.analysis.complete"
    and
        Kafka->>Graph: Trigger Suspect Ingestion
        Graph->>Graph: Map transaction paths in Neo4j
        Graph->>Kafka: Publish Event "graph.sync.complete"
    end

    Kafka->>Case: Trigger LangGraph Specialists flow
    Case->>Case: Commander and Supervisor evaluate risk score
    
    alt Risk Score > 80% (Lock Action Required)
        Case->>Bank: RequestHold (Account SBI-9911)
        Bank->>Bank: Lock balance registry entry
        Bank-->>Case: Hold Successful (Hold ID: sbi_hold_882)
    end

    Case->>Kafka: Publish Event "notification.broadcast"
    Kafka->>Ws: Consume alert
    Ws->>Investigator: WebSocket Push Alert
    Note over Investigator: UI updates showing Case #4481 holds.
```

---

## 2. Event Payload References

### 2.1 Event: `evidence.hash.generated`
*   **Published by**: Evidence Vault Service.
*   **Payload Example**:
    ```json
    {
      "event_id": "evt_990182_uuid",
      "timestamp": "2026-07-15T10:31:05Z",
      "case_id": "992a-bb33-cc44-dd55",
      "evidence_id": "ev_8822_uuid",
      "file_hash_sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
      "file_type": "audio/wav"
    }
    ```

### 2.2 Event: `ai.analysis.complete`
*   **Published by**: AI Inference Service.
*   **Payload Example**:
    ```json
    {
      "event_id": "evt_990204_uuid",
      "timestamp": "2026-07-15T10:31:12Z",
      "case_id": "992a-bb33-cc44-dd55",
      "voice_cloning_prob": 0.985,
      "ocr_authenticity_prob": 0.125,
      "is_deepfake": true
    }
    ```
