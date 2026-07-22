# 03. How It Works: End-to-End Pipeline

This document explains exactly how Aegis OS processes a digital fraud report from the moment a citizen submits evidence to the final notification updates.

---

## 1. Pipeline Execution Flow

```
[Citizen Device] 
      │ (Uploads deepfake/file)
      ▼
[API Gateway] ──────► [Keycloak Auth Validation]
      │
      ▼ (gRPC forwarding)
[Case Manager] ─────► [Writes to PostgreSQL]
      │
      ▼ (Kafka publish)
[Kafka Queue]
      ├───► [AI Analysis Service] (Runs OCR & Deepfake Spectrograms)
      │
      └───► [Agent Orchestrator] (Runs LangGraph Consensus flow)
                 │
                 ▼ (If risk matches community alert)
            [Bank Service] ───► [Triggers SBI/HDFC hold registers]
                 │
                 ▼ (WebSocket push)
            [Notification Hub]
                 │
                 ▼ (Toast update)
            [Frontend Portals]
```

---

## 2. Step-by-Step Execution Lifecycle

### Step 1: Citizen Uploads Evidence
*   **Input**: The citizen uploads an audio file (suspicious call recording) and a PDF file (alleged police warrant).
*   **Processing**: The citizen application splits files into chunk arrays and sends them to the endpoint `/api/v1/evidence/upload`.
*   **Output**: Streamed chunk bytes.
*   **Reason**: Large files must be uploaded in chunks to prevent memory exhaustion.

### Step 2: API Gateway Ingress
*   **Input**: Streamed payload bytes and authorization headers.
*   **Processing**: Extracts the JWT Bearer token, matches the path `/api/v1/evidence/upload`, and verifies the rate-limiting token bucket.
*   **Output**: Sanitized header parameters.
*   **Reason**: Prevents Denial-of-Service (DoS) attacks and blocks unauthorized requests.

### Step 3: Keycloak Authentication Validation
*   **Input**: Bearer token string.
*   **Processing**: Decodes the token signature and verifies active claims (user has the `citizen` role).
*   **Output**: Validated claims object (UID: `992a-bb33`).
*   **Reason**: Validates identity before writing to databases.

### Step 4: Case Manager Registration
*   **Input**: Claims object and complaint form inputs.
*   **Processing**: Performs schema validations (Zod format equivalents in Go) and creates a transaction entry.
*   **Output**: Case ID (`4481`) and a database transaction state.
*   **Reason**: Ensures a unique, trackable ticket exists before triggering heavy analysis.

### Step 5: Evidence Service Cryptographic Hashing
*   **Input**: Raw chunk buffers.
*   **Processing**: Assembles the chunks, computes the SHA-256 signature, encrypts the file using AES-256, and stores it in the Evidence Vault.
*   **Output**: `SHA-256: e3b0c442...`
*   **Reason**: Guarantees evidence integrity and legal chain of custody.

### Step 6: AI Multi-Modal Inference
*   **Input**: Trigger event with file references.
*   **Processing**:
    1.  The audio file is converted into a Mel-spectrogram and passed to the voice-cloning classifier.
    2.  The document PDF is processed via DBNet-v2 to extract text and evaluate seal legitimacy.
*   **Output**: Deepfake probability score (`0.985`) and document authenticity metrics.
*   **Reason**: Quantifies risk indicators automatically.

### Step 7: Graph Intelligence Mapping
*   **Input**: Suspect metadata (phone number, bank account, UPI ID).
*   **Processing**: Maps entities to Neo4j nodes. The Graph Syncer runs community detection queries to check for links to known fraud rings.
*   **Output**: Risk propagation value (`85.2`).
*   **Reason**: Identifies connected fraud rings.

### Step 8: LangGraph Agent Orchestrator
*   **Input**: Risk indicators, graph networks, and OCR outputs.
*   **Processing**: LangGraph specialist agents negotiate:
    1.  *Evidence Agent* catalogs findings.
    2.  *Graph Agent* highlights link counts.
    3.  *Risk Agent* determines if a critical threshold has been breached.
*   **Output**: Approved intervention action plan.
*   **Reason**: Prevents false positive blocks.

### Step 9: Bank Service Lock Action
*   **Input**: Targeted account details (SBI account `11223344`).
*   **Processing**: Dispatches gRPC call to Bank Service, which calls the NPCI registry wrapper.
*   **Output**: Account status: `HOLD_ACTIVE`.
*   **Reason**: Halts immediate cash withdrawals.

### Step 10: Notification Hub & Frontend Toast
*   **Input**: Hold status confirmation.
*   **Processing**: Pushes a WebSocket alert to active frontends.
*   **Output**: Banner popup on the Investigator and Bank dashboards.
*   **Reason**: Gives administrators instant visibility into active cases.
