# Aegis OS: API Contract Specification
## OpenAPI 3.1 Specifications, WebSocket Protocols, Webhooks, and Request Sequence Flows
*Prepared by Aegis OS Systems API Engineering Group*

---

## SECTION 1: API Architecture & Common Conventions

### 1.1 Ingress, Routing & Versioning
*   **Base URL**: `https://api.aegis.gov.in`
*   **Protocol**: HTTPS (TLS 1.3 only).
*   **Versioning**: All endpoints use prefix versioning: `https://api.aegis.gov.in/v1`.
*   **Deprecation Policy**: Deprecated endpoints return a header `Deprecation: @<timestamp>`. Transition periods last 90 days before endpoint shutdown.

### 1.2 Authentication Framework
1.  **JWT access tokens**: Deployed in headers as `Authorization: Bearer <token>`. Expiry is 15 minutes.
2.  **Refresh tokens**: Expiry is 7 days, exchanged via `/api/v1/auth/refresh`.
3.  **API Keys**: Third-party banks use header authentication: `X-Aegis-Api-Key: <key>`.

### 1.3 Pagination, Filtering & Sorting
*   **Pagination**: standard query parameters `page` and `limit`. Max limit = 100.
*   **Filtering**: exact matching filters (e.g. `?status=INITIATED`).
*   **Sorting**: field parameters (e.g. `?sort=-created_at` where `-` indicates descending order).

---

## SECTION 2: Common Data Schemas & Errors

### 2.1 Standard Error Model
Every error response matches the following schema layout:

```json
{
  "error_code": "RESOURCE_NOT_FOUND",
  "message": "The requested case file does not exist.",
  "timestamp": "2026-07-15T02:27:00Z",
  "validation_errors": [
    {
      "field": "case_id",
      "reason": "Must be a valid UUID v4 format."
    }
  ]
}
```

### 2.2 Standard Error Classifications
*   `VALIDATION_ERROR` (Status: `400 Bad Request`)
*   `UNAUTHORIZED` (Status: `401 Unauthorized`)
*   `FORBIDDEN_ACCESS` (Status: `403 Forbidden`)
*   `RATE_LIMIT_EXCEEDED` (Status: `429 Too Many Requests`)
*   `TRANSACTION_HOLD_FAILED` (Status: `422 Unprocessable Entity`)
*   `SERVICE_TIMEOUT` (Status: `503 Service Unavailable`)

---

## SECTION 3: API Sequence Flows (Sequence Diagrams)

### 3.1 File Upload & Forensic Verification Flow
This diagram details the sequence flow for uploading evidence, verifying liveness, and signing metadata certificates via HSM key vaults.

```mermaid
sequenceDiagram
    participant UI as Investigator Dashboard
    participant GW as Go API Gateway
    participant DEIL as Evidence Service (DEIL)
    participant HSM as Hardware Security Vault
    participant S3 as WORM Object Store
    
    UI->>GW: POST /api/v1/evidence/upload (Chunk Init)
    GW-->>UI: 201 Created (Upload ID)
    
    loop For Every Chunk
        UI->>GW: PUT /api/v1/evidence/upload/{id}/chunk (Binary payload)
        GW->>DEIL: Write chunk segment
        DEIL-->>GW: Chunk ACK
    end
    
    UI->>GW: POST /api/v1/evidence/upload/{id}/complete
    GW->>DEIL: Finalize stream & calculate SHA-256
    DEIL->>HSM: Sign evidence hash
    HSM-->>DEIL: Crypto Signature Certificate
    DEIL->>S3: Write payload to WORM bucket
    S3-->>DEIL: Storage ACK
    DEIL-->>GW: Signed Evidence Token
    GW-->>UI: 200 OK (Verification Complete)
```

### 3.2 Real-Time Voice Scam Intercept Flow
Traces how the system intercepts suspicious calls and issues warnings.

```mermaid
sequenceDiagram
    participant Tel as Telecom Gateway Node
    participant GW as Go API Gateway
    participant VS as Voice Scam Agent
    participant Tri as Triton AI Server
    participant WS as Notification Hub (WebSockets)
    participant UI as Citizen App Interface

    Tel->>GW: POST /api/v1/verify/media (Audio Chunk Stream)
    GW->>VS: Route audio segment
    VS->>Tri: Extract speech embeddings & analyze liveness
    Tri-->>VS: Spectrogram probability rating: 0.94
    VS->>GW: Trigger Threat Alert
    GW->>WS: Broadcast alert warning
    WS-->>UI: PUSH Alert Notification (Suspicious call warning)
```

---

## SECTION 4: OpenAPI 3.1 YAML Specification

The following YAML schema defines the platform's REST APIs.

```yaml
openapi: 3.1.0
info:
  title: Aegis OS Digital Public Safety API Contract
  version: 1.0.0
  description: Single source of truth for backend services, agents, and external integrations.
paths:

  /api/v1/auth/login:
    post:
      summary: Authenticates user credentials and verifies MFA parameters.
      operationId: authLogin
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required:
                - username
                - password
                - mfa_token
              properties:
                username:
                  type: string
                password:
                  type: string
                mfa_token:
                  type: string
                  pattern: '^[0-9]{6}$'
      responses:
        '200':
          description: Successful authentication. Returns session token.
          content:
            application/json:
              schema:
                type: object
                properties:
                  access_token:
                    type: string
                  refresh_token:
                    type: string
                  expires_in:
                    type: integer
        '401':
          description: Invalid username, password, or MFA parameters.

  /api/v1/complaints/submit:
    post:
      summary: Registers a new complaint from citizen apps or web interfaces.
      operationId: submitComplaint
      security:
        - OAuth2Bearer: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required:
                - reporter_phone
                - suspect_phone
                - report_text
                - occurred_at
              properties:
                reporter_phone:
                  type: string
                  pattern: '^\+?[1-9]\d{1,14}$'
                suspect_phone:
                  type: string
                  pattern: '^\+?[1-9]\d{1,14}$'
                report_text:
                  type: string
                  minLength: 20
                occurred_at:
                  type: string
                  format: date-time
      responses:
        '201':
          description: Case created successfully.
          content:
            application/json:
              schema:
                type: object
                properties:
                  case_id:
                    type: string
                    format: uuid
                  status:
                    type: string
        '400':
          description: Missing or invalid complaint parameters.

  /api/v1/cases:
    get:
      summary: Lists case files. Supports paging and filtering.
      operationId: listCases
      security:
        - OAuth2Bearer: ["ROLE_INVESTIGATOR"]
      parameters:
        - name: page
          in: query
          required: false
          schema:
            type: integer
            default: 1
        - name: limit
          in: query
          required: false
          schema:
            type: integer
            default: 20
        - name: status
          in: query
          required: false
          schema:
            type: string
            enum: [INITIATED, ANALYZING, INTERCEPTED, CLOSED]
      responses:
        '200':
          description: List of cases retrieved successfully.
          content:
            application/json:
              schema:
                type: object
                properties:
                  total_count:
                    type: integer
                  cases:
                    type: array
                    items:
                      type: object
                      properties:
                        case_id:
                          type: string
                          format: uuid
                        status:
                          type: string
                        severity_score:
                          type: number

  /api/v1/integrations/bank/hold:
    post:
      summary: Requests an automated temporary transfer freeze from partner bank databases.
      operationId: triggerBankHold
      security:
        - ApiKeyAuth: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required:
                - case_id
                - bank_code
                - account_hash
              properties:
                case_id:
                  type: string
                  format: uuid
                bank_code:
                  type: string
                account_hash:
                  type: string
                  pattern: '^[a-fA-F0-9]{64}$'
      responses:
        '200':
          description: Transaction hold applied successfully.
          content:
            application/json:
              schema:
                type: object
                properties:
                  hold_id:
                    type: string
                    format: uuid
                  status:
                    type: string
                    enum: [ACTIVE, FAILED]
        '422':
          description: Transaction freeze failed validation checks.

  /api/v1/chat/query:
    post:
      summary: Submits query to assistant. Returns streaming text block references.
      operationId: chatQuery
      security:
        - OAuth2Bearer: ["ROLE_INVESTIGATOR"]
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required:
                - prompt
              properties:
                prompt:
                  type: string
      responses:
        '200':
          description: Stream initiated successfully.
          headers:
            Content-Type:
              schema:
                type: string
                example: text/event-stream

components:
  securitySchemes:
    OAuth2Bearer:
      type: oauth2
      flows:
        authorizationCode:
          authorizationUrl: https://auth.aegis.gov.in/auth
          tokenUrl: https://auth.aegis.gov.in/token
          scopes:
            ROLE_INVESTIGATOR: Read write access to case files.
            ROLE_SUPERVISOR: Administrative approval rights.
    ApiKeyAuth:
      type: apiKey
      in: header
      name: X-Aegis-Api-Key
```

---

## SECTION 5: WebSocket Protocol (Real-Time Broadcast)

Coordinates real-time WebSocket connection handshakes and payload schemas.

### 5.1 Connection Handshake
*   **Protocol**: WebSockets (WSS).
*   **URL**: `wss://api.aegis.gov.in/v1/alerts/connect?token=<JWT_TOKEN>`
*   **Protocol Validation**: Connection is refused if token validations fail.

### 5.2 Dynamic WebSocket Messages

#### Client Subscription Message
```json
{
  "action": "SUBSCRIBE",
  "channel": "alerts:local:7F3A"
}
```

#### Server Alert Notification
```json
{
  "event": "THREAT_ALERT",
  "timestamp": 1781489600,
  "payload": {
    "threat_id": "THR-882F",
    "threat_class": "VOIP_PHISHING",
    "severity": 0.94,
    "target_phone_prefix": "+9198450",
    "dna_fingerprint": "SHA256-4A9B1..."
  }
}
```

---

## SECTION 6: Webhook Specifications

Partner bank and telecom gateways communicate changes using webhooks.

### 6.1 Authentication & Signature Verification
*   Webhooks include validation signatures: `X-Aegis-Signature: <hmac_sha256_hash>`.
*   Signatures are calculated using secret payload keys:
    $$\text{Signature} = \text{HMAC-SHA256}(\text{Raw Payload}, \text{Secret Key})$$

### 6.2 Event Payload: `bank.hold.updated`
```json
{
  "event_id": "EVT-0822",
  "event_type": "bank.hold.updated",
  "timestamp": "2026-07-15T02:27:00Z",
  "payload": {
    "hold_id": "HLD-9981F",
    "account_hash": "a8f4c2e6...",
    "bank_code": "SBI_IN",
    "status": "ACTIVE",
    "held_amount": 12500.00
  }
}
```

### 6.3 Event Payload: `evidence.verified`
```json
{
  "event_id": "EVT-0823",
  "event_type": "evidence.verified",
  "timestamp": "2026-07-15T02:27:02Z",
  "payload": {
    "evidence_id": "EVI-441F",
    "file_hash_sha256": "4A7F9...",
    "verification_status": "VERIFIED",
    "evidence_confidence": 0.98
  }
}
```
