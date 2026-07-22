# Aegis OS: Low-Level Design (LLD) Document
## Technical Implementation Specifications for Digital Public Safety OS
*Prepared by Aegis OS Systems Architecture & Engineering Team*

---

## SECTION 1: Overall Repository Structure

Aegis OS is structured as a monorepo to manage dependencies across frontends, backend microservices, specialized agents, and shared cryptographic libraries.

```
aegis-platform/
├── apps/
│   ├── citizen-portal/           # Next.js web application for citizen interface
│   ├── investigator-dashboard/   # Next.js portal for forensic investigators
│   ├── admin-dashboard/          # Next.js dashboard for system health & configurations
│   ├── bank-portal/              # Next.js dashboard for bank fraud analysts
│   └── mobile-companion/         # React Native mobile application
├── services/
│   ├── gateway/                  # Go API Gateway (routing, rate-limiting, authentication)
│   ├── case-manager/             # Go service coordinating transactional case state
│   ├── graph-syncer/             # Go service feeding Neo4j nodes from Kafka events
│   ├── notification-hub/         # Go WebSockets hub routing real-time alerts
│   └── ai-analyzer/              # Python FastAPI Triton wrapper for AI model execution
├── agents/
│   ├── core/                     # LangGraph python orchestrator loops
│   ├── commander/                # Agent core for priority evaluations
│   ├── supervisor/               # Agent scheduler & load balancer
│   └── specialists/              # Sub-agents (Voice, Document, Graph, Finance, Evidence)
├── ai-models/
│   ├── speech-verification/      # ECAPA-TDNN model configurations & weights
│   ├── deepfake-video/           # EfficientNet-B4 + GRU weights
│   ├── ocr-engine/               # DBNet + ViT document parsing weights
│   └── threat-prediction/        # ST-GCN modeling scripts
├── shared/
│   ├── go/
│   │   ├── crypto/               # SHA-256 evidence hashing and HSM signing libraries
│   │   ├── database/             # PostgreSQL database hooks & model definitions
│   │   └── telemetry/            # Prometheus tracing config wrapper
│   └── python/
│       ├── model-helpers/        # Triton client and pre-processing functions
│       └── protocols/            # MACP protobuf definitions
├── database/
│   ├── migrations/               # PostgreSQL Alembic/Go-Migrate migration scripts
│   ├── neo4j/                    # Cypher index setup queries
│   └── qdrant/                   # Collection schema configurations
├── deployment/
│   ├── docker/                   # Isolated service Dockerfiles
│   ├── k8s/                      # Helm charts for Kubernetes resources
│   └── terraform/                # IaC definitions for AWS cloud infra
├── scripts/
│   ├── dev-setup/                # Local database seed scripts
│   └── backup/                   # S3 database backup automation
├── monitoring/
│   ├── prometheus/               # Metric scraping configurations
│   └── grafana/                  # System & threat dashboard exports
├── tests/
│   ├── unit/                     # Shared unit tests
│   ├── integration/              # Multi-agent transaction flows
│   └── performance/              # k6 load testing configurations
└── docs/                         # Developer guidelines & REST endpoints
```

---

## SECTION 2: Frontend Design

All web applications are built using **Next.js (v14)** with TypeScript and Tailwind CSS. State management is handled via **Zustand** for transient UI states, and **React Query** for server state sync.

```
                  ┌───────────────────────────────┐
                  │       Zustand UI State        │
                  └───────────────┬───────────────┘
                                  │ (Syncs)
         ┌────────────────────────┼────────────────────────┐
         ▼                        ▼                        ▼
 ┌───────────────┐        ┌───────────────┐        ┌───────────────┐
 │Citizen Portal │        │ Investigator  │        │  Admin Panel  │
 │ - Report Form │        │ - Graph View  │        │ - Health logs │
 │ - App Alerts  │        │ - Evidence    │        │ - IAM controls│
 └───────────────┘        └───────────────┘        └───────────────┘
         │                        │                        │
         └────────────────────────┼────────────────────────┘
                                  │ (REST / WebSockets)
                                  ▼
                  ┌───────────────────────────────┐
                  │       Go API Gateway          │
                  └───────────────────────────────┘
```

### 2.1 Citizen Portal
*   **Purpose**: Public gateway for reporting incidents, scanning currency/warrants, and receiving localized alerts.
*   **Components**:
    *   `ComplaintForm`: Multi-page intake wizard with Drag-and-Drop file capabilities.
    *   `CameraScanner`: Accesses local camera APIs for optical scanning.
    *   `AlertFeed`: Stream of localized alert indicators.
*   **API Calls**:
    *   `POST /api/v1/complaints/submit`
    *   `POST /api/v1/verify/media`
    *   `GET /api/v1/alerts/local`
*   **State Management**: `useComplaintStore` tracking form progress and file upload states.
*   **Navigation**: Standard responsive client-side routing (`/`, `/report`, `/alerts`, `/profile`).
*   **Permissions**: Public Access with optional user profile tokens for case tracking.
*   **Loading Flow**: Skeleton UI renders while metadata checks execute; custom progress bars for file uploads.
*   **Error Flow**: Client-side validation checks trigger input warnings; server timeouts show try-again options.

### 2.2 Police Investigator Dashboard
*   **Purpose**: Centralized case manager, graph explorer, and report generator for law enforcement.
*   **Components**:
    *   `CaseList`: Filterable table showing active cases grouped by urgency.
    *   `EntityGraph`: Interactive D3.js or Cytoscape map visualizing Neo4j neighbor trees.
    *   `TimelineBuilder`: Chronological narrative timeline.
    *   `ReportGenerator`: Document compiler with PDF export capabilities.
*   **API Calls**:
    *   `GET /api/v1/cases`
    *   `GET /api/v1/cases/{id}`
    *   `GET /api/v1/graph/neighbors?node_id={id}`
    *   `POST /api/v1/cases/{id}/report`
*   **State Management**: `useActiveCaseStore` tracking currently selected node mappings and query parameters.
*   **Navigation**: Strict routing behind auth checks (`/cases`, `/explore`, `/timeline`, `/reports`).
*   **Permissions**: Restricted to authorized police roles (`ROLE_INVESTIGATOR`, `ROLE_SUPERVISOR`).
*   **Loading Flow**: Displays loading indicators over the graph viewport during Neo4j queries.
*   **Error Flow**: Dynamic error alerts display if a bank hold request fails, with retry buttons for authorized supervisors.

### 2.3 Admin Dashboard
*   **Purpose**: System configurations, user directory controls, IAM allocations, and monitoring dashboards.
*   **Components**:
    *   `SystemHealth`: Visual charts mapping throughput metrics from Grafana APIs.
    *   `UserDirectory`: User search and permission settings.
    *   `ConfigManager`: Form configurations adjusting consensus parameters.
*   **API Calls**:
    *   `GET /api/v1/system/health`
    *   `POST /api/v1/admin/users/permissions`
    *   `PUT /api/v1/admin/config`
*   **State Management**: `useAdminSystemStore` tracking runtime alerts and active configurations.
*   **Navigation**: Restricted root-level dashboard access (`/admin/health`, `/admin/users`, `/admin/config`).
*   **Permissions**: Super-admin authentication required (`ROLE_SYSTEM_ADMIN`).
*   **Loading Flow**: System status indicators show progress states during configurations sync.
*   **Error Flow**: Errors are logged to monitoring endpoints, prompting recovery actions in case of DB connection drops.

### 2.4 Bank Portal
*   **Purpose**: Allows partner bank analysts to monitor high-risk transfers and approve/deny holds.
*   **Components**:
    *   `HoldRequests`: Triage table showing active account holds.
    *   `MuleRiskExplorer`: Displays the account's GNN risk rating.
*   **API Calls**:
    *   `GET /api/v1/integrations/bank/holds`
    *   `POST /api/v1/integrations/bank/hold/resolve`
*   **State Management**: `useBankHoldStore` tracking active hold resolutions.
*   **Navigation**: Secure routing access (`/bank/holds`, `/bank/accounts`).
*   **Permissions**: Restricted to banking partner analysts (`ROLE_BANK_ANALYST`).
*   **Loading Flow**: Displays lock status overlays on transactional records during update cycles.
*   **Error Flow**: Banking API timeout alerts notify analysts to verify accounting ledgers.

### 2.5 AI Investigation Assistant Chat
*   **Purpose**: Conversational workspace interface for investigators to query case files and generate briefs.
*   **Components**:
    *   `ChatWindow`: Scrollable conversational interface.
    *   `ReferenceCard`: Displays source files linked to response paragraphs.
*   **API Calls**:
    *   `POST /api/v1/chat/query`
*   **State Management**: `useChatSessionStore` tracking active dialogue loops and file links.
*   **Navigation**: Embedded sidebar workspace.
*   **Permissions**: Restricted to authorized investigators (`ROLE_INVESTIGATOR`).
*   **Loading Flow**: Streaming output returns tokens in real-time as they generate from the LLM.
*   **Error Flow**: Displays error notifications if connection limits are crossed, with retry options for the current question.

---

## SECTION 3: Backend Services

Aegis OS implements a microservices pattern, optimizing for concurrency, low memory usage, and rapid event processing.

```
                    ┌───────────────────────────────┐
                    │        Go API Gateway         │
                    └───────────────┬───────────────┘
                                    │ (gRPC / REST)
         ┌──────────────────────────┼──────────────────────────┐
         ▼                          ▼                          ▼
 ┌───────────────┐          ┌───────────────┐          ┌───────────────┐
 │ Case Manager  │          │ Graph Syncer  │          │ AI Analyzer   │
 │   Go / SQL    │          │  Go / Neo4j   │          │ Python / Triton│
 └───────────────┘          └───────────────┘          └───────────────┘
         │                          │                          │
         └──────────────────────────┼──────────────────────────┘
                                    │ (Kafka Streams)
                                    ▼
                    ┌───────────────────────────────┐
                    │       Notification Hub        │
                    │      WebSockets Router        │
                    └───────────────────────────────┘
```

### 3.1 API Gateway Service
*   **Purpose**: Primary ingress controller routing, authenticating, and validating API calls.
*   **Implementation**: Go language, using gin framework and Keycloak SDK integration.
*   **Folder Structure**:
    ```
    services/gateway/
    ├── cmd/main.go               # Entry point
    ├── internal/
    │   ├── auth/                 # OAuth2 and JWT validation handlers
    │   ├── ratelimit/            # Redis Token Bucket limits middleware
    │   └── router/               # Route rules mappings
    ├── config/                   # Config parameters
    └── Dockerfile
    ```
*   **Dependencies**: Redis (caching rate-limits), Keycloak (identity checks).
*   **Events**: Writes routing metric updates to Prometheus.
*   **Database Access**: None.
*   **Caching**: Caches JWT validation states inside local memory for 5 seconds.
*   **Authentication**: Keycloak JWT verification logic.
*   **Communication**: Routes commands to backend components using gRPC.

### 3.2 Case Manager Service
*   **Purpose**: coordinates database writes, status logs, and timeline allocations.
*   **Implementation**: Go language using SQLBoiler ORM components.
*   **Folder Structure**:
    ```
    services/case-manager/
    ├── cmd/main.go
    ├── internal/
    │   ├── handlers/             # REST endpoint controllers
    │   ├── models/               # SQL db mappings
    │   └── timeline/             # Chronological compile helpers
    ├── migrations/               # Alembic/Go migration scripts
    └── Dockerfile
    ```
*   **Dependencies**: PostgreSQL, Kafka (publishes state change updates).
*   **Events**: Publishes status events to `scam.case.status`.
*   **Database Access**: Read-write access to core PostgreSQL tables.
*   **Caching**: Caches case metadata in Redis for 1 minute.
*   **Authentication**: Role validation checks over incoming JWT claims headers.
*   **Communication**: REST API endpoints for user traffic, and gRPC channels for internal components.

### 3.3 Graph Syncer Service
*   **Purpose**: Subscribes to transaction topics and updates Neo4j.
*   **Implementation**: Go language using the official Neo4j Driver.
*   **Folder Structure**:
    ```
    services/graph-syncer/
    ├── cmd/main.go
    ├── internal/
    │   ├── consumer/             # Kafka consumer handlers
    │   └── cypher/               # Cypher query maps
    └── Dockerfile
    ```
*   **Dependencies**: Kafka, Neo4j.
*   **Events**: Subscribes to `scam.graph.sync`.
*   **Database Access**: Writes transaction updates to Neo4j.
*   **Caching**: None.
*   **Authentication**: Authenticated via mutual TLS (mTLS) configurations.
*   **Communication**: Asynchronous topic consumption.

### 3.4 AI Analyzer Service
*   **Purpose**: Manages preprocessing, inference queues, and postprocessing.
*   **Implementation**: Python FastAPI using the Triton Inference Client library.
*   **Folder Structure**:
    ```
    services/ai-analyzer/
    ├── app/
    │   ├── main.py
    │   ├── pipelines/            # Pre- and post-processing functions
    │   └── triton_client.py      # Triton server interface wrapper
    ├── tests/
    └── Dockerfile
    ```
*   **Dependencies**: Triton Inference Server, Qdrant Client SDK.
*   **Events**: Subscribes to `scam.ai.eval` and publishes outcomes to `scam.case.status`.
*   **Database Access**: Checks face/voice fingerprints in Qdrant.
*   **Caching**: Caches model inference results in Redis for 5 minutes.
*   **Authentication**: Token authentication required on routing channels.
*   **Communication**: gRPC interfaces for fast inference pipelines.

### 3.5 Notification Hub Service
*   **Purpose**: Routes real-time WebSocket warning alerts to clients.
*   **Implementation**: Go language using Gorilla WebSockets.
*   **Folder Structure**:
    ```
    services/notification-hub/
    ├── cmd/main.go
    ├── internal/
    │   ├── ws/                   # WebSocket connection pool handlers
    │   └── broker/               # Kafka consumer integrations
    └── Dockerfile
    ```
*   **Dependencies**: Kafka, Redis Pub/Sub.
*   **Events**: Subscribes to `scam.alerts.dispatch`.
*   **Database Access**: Read-only case summary views in PostgreSQL.
*   **Caching**: Caches connection states in Redis.
*   **Authentication**: Validates connection parameters against JWT strings.
*   **Communication**: WebSocket channels for clients, and gRPC routes for internal alerts.

---

## SECTION 4: Database Design (PostgreSQL Core)

PostgreSQL (with TimescaleDB extension enabled) handles relational incident tables, audit logs, and status records.

```
┌─────────────────────────────────────────────────────────────┐
│                       PostgreSQL Core                       │
├─────────────────────────────────────────────────────────────┤
│ cases (id PK, timestamp, status, severity_score)            │
│  │                                                          │
│  ├─◄ complaints (id PK, case_id FK, citizen_id, report_text)│
│  │                                                          │
│  ├─◄ evidence (id PK, case_id FK, file_hash, WORM_url)      │
│  │                                                          │
│  └─◄ holds (id PK, case_id FK, account_hash, status)        │
│                                                             │
│ audit_trail (id PK, user_id, action_taken, target_hash)     │
└─────────────────────────────────────────────────────────────┘
```

### 4.1 Schema Blueprint

#### Table: `cases`
*   **Purpose**: Core case records tracking global severity levels.
*   **Columns**:
    *   `id` (UUID, Primary Key, Default: `gen_random_uuid()`)
    *   `created_at` (TIMESTAMP WITH TIME ZONE, Default: `NOW()`)
    *   `status` (VARCHAR(50), Constraint: `status_check IN ('INITIATED', 'ANALYZING', 'INTERCEPTED', 'CLOSED')`)
    *   `severity_score` (NUMERIC(3,2), Constraint: `score_range CHECK (severity_score >= 0.0 AND severity_score <= 1.0)`)
*   **Indexes**:
    *   `idx_cases_status` on (`status`)
    *   `idx_cases_created_at` on (`created_at` DESC)
*   **Partitioning**: None.

#### Table: `complaints`
*   **Purpose**: Stores complain reports, target numbers, and demographic details.
*   **Columns**:
    *   `id` (UUID, Primary Key)
    *   `case_id` (UUID, Foreign Key referencing `cases(id)` ON DELETE CASCADE)
    *   `citizen_id` (UUID, Nullable)
    *   `reporter_phone` (VARCHAR(20))
    *   `suspect_phone` (VARCHAR(20))
    *   `report_text` (TEXT)
    *   `occurred_at` (TIMESTAMP WITH TIME ZONE)
*   **Indexes**:
    *   `idx_complaints_suspect_phone` on (`suspect_phone`)
    *   `idx_complaints_case_id` on (`case_id`)

#### Table: `evidence`
*   **Purpose**: Tracks evidence metadata, WORM storage URLs, and cryptographic signatures.
*   **Columns**:
    *   `id` (UUID, Primary Key)
    *   `case_id` (UUID, Foreign Key referencing `cases(id)`)
    *   `file_name` (VARCHAR(255))
    *   `file_hash_sha256` (CHAR(64), Unique Constraint)
    *   `worm_storage_url` (VARCHAR(512))
    *   `verification_status` (VARCHAR(30), Default: `PENDING`)
    *   `hsm_signature` (TEXT)
*   **Indexes**:
    *   `idx_evidence_hash` on (`file_hash_sha256`)

#### Table: `holds`
*   **Purpose**: Tracks bank holding statuses.
*   **Columns**:
    *   `id` (UUID, Primary Key)
    *   `case_id` (UUID, Foreign Key referencing `cases(id)`)
    *   `bank_code` (VARCHAR(20))
    *   `account_hash` (CHAR(64))
    *   `hold_status` (VARCHAR(30))
    *   `requested_at` (TIMESTAMP WITH TIME ZONE, Default: `NOW()`)
*   **Indexes**:
    *   `idx_holds_account` on (`account_hash`)

#### Table: `audit_trail` (TimescaleDB Hypertable)
*   **Purpose**: Keeps append-only logs of system interactions for security reviews.
*   **Columns**:
    *   `id` (BIGSERIAL)
    *   `created_at` (TIMESTAMP WITH TIME ZONE, NOT NULL)
    *   `user_id` (UUID, NOT NULL)
    *   `action_taken` (VARCHAR(100), NOT NULL)
    *   `target_entity_id` (UUID)
    *   `client_ip` (INET)
*   **Primary Key**: (`id`, `created_at`)
*   **Partitioning**: TimescaleDB chunk partitioning by time interval `1 day`.

### 4.2 Data Archiving Strategy
*   **Hot Tier**: Active database memory stores 90 days of transactions in TimescaleDB chunks.
*   **Warm Tier**: Chunks aged $> 90$ days are compressed using TimescaleDB compression policies.
*   **Cold Tier**: Cases closed for over 1 year are exported to parquet files and stored on S3. They are removed from PostgreSQL, but remain accessible for analytics queries via Athena.

---

## SECTION 5: Neo4j Graph Model

Neo4j maps structural relationships across identities, accounts, SIMs, and locations.

```
 (Citizen)-[:TRANSFERRED_TO]->(Mule Account)-[:LAYERED_TO]->(Mule Account)
     ▲                                                ▲
  [LOGGED_IN]                                     [LOGGED_IN]
     │                                                │
 (Device)                                          (Device)
```

### 5.1 Ontology Design

#### Node: `Citizen`
*   *Properties*: `uuid` (Unique), `vulnerability_score` (Float), `geographic_region` (String).

#### Node: `Suspect`
*   *Properties*: `uuid` (Unique), `threat_rating` (Float), `dna_fingerprint` (String).

#### Node: `Account`
*   *Properties*: `hash` (Unique), `bank_code` (String), `risk_index` (Float), `status` (String).

#### Node: `Phone`
*   *Properties*: `number_hash` (Unique), `carrier` (String), `whitelist_flag` (Boolean).

#### Node: `Device`
*   *Properties*: `fingerprint_hash` (Unique), `os_type` (String).

### 5.2 Indexes & Constraints
```cypher
CREATE CONSTRAINT FOR (c:Citizen) REQUIRE c.uuid IS UNIQUE;
CREATE CONSTRAINT FOR (s:Suspect) REQUIRE s.uuid IS UNIQUE;
CREATE CONSTRAINT FOR (a:Account) REQUIRE a.hash IS UNIQUE;
CREATE CONSTRAINT FOR (p:Phone) REQUIRE p.number_hash IS UNIQUE;
CREATE CONSTRAINT FOR (d:Device) REQUIRE d.fingerprint_hash IS UNIQUE;

CREATE INDEX FOR (a:Account) ON (a.status);
```

### 5.3 Cypher Query Patterns

#### Query: Trace Smurfing Transfer Path (up to 4 hops)
```cypher
MATCH path = (origin:Account {hash: $origin_hash})-[:TRANSFERRED_TO*1..4]->(mule:Account)
WHERE mule.risk_index > 0.85
RETURN path, [node IN nodes(path) | node.hash] AS hops, mule.bank_code;
```

#### Query: Find Devices Shared by Suspicious Accounts
```cypher
MATCH (a1:Account)-[:LOGGED_IN_FROM]->(d:Device)<-[:LOGGED_IN_FROM]-(a2:Account)
WHERE a1.hash <> a2.hash AND a1.risk_index > 0.80
RETURN d.fingerprint_hash, collect(distinct a2.hash) AS linked_accounts;
```

---

## SECTION 6: Vector Database (Qdrant Design)

Qdrant handles high-dimensional vector searches, matching biometric profiles and document templates.

```
 ┌─────────────────────────────────────────────────────────────┐
 │                         Qdrant Core                         │
 ├─────────────────────────────────────────────────────────────┤
 │ collection: face_embeddings (vector: 512, metric: Cosine)   │
 │ collection: voice_fingerprints (vector: 512, metric: Cosine)│
 │ collection: doc_templates (vector: 768, metric: Euclidean)  │
 └─────────────────────────────────────────────────────────────┘
```

### 6.1 Collection Configurations

#### Collection: `voice_fingerprints`
*   **Vector Dimensions**: 512 (ECAPA-TDNN feature size).
*   **Distance Metric**: Cosine similarity.
*   **Payload Schema**:
    *   `suspect_id` (Keyword)
    *   `carrier_source` (Keyword)
    *   `added_at` (Integer timestamp)

#### Collection: `face_embeddings`
*   **Vector Dimensions**: 512 (ArcFace feature size).
*   **Distance Metric**: Cosine similarity.
*   **Payload Schema**:
    *   `case_id` (Keyword)
    *   `file_signature` (Keyword)

#### Collection: `doc_templates`
*   **Vector Dimensions**: 768 (ViT latent representation size).
*   **Distance Metric**: Euclidean distance.
*   **Payload Schema**:
    *   `document_class` (Keyword)
    *   `is_forgery` (Bool)

### 6.2 Similarity Search Logic
*   **Confidence Thresholds**: Similarity searches require minimum confidence scores:
    *   Voice Profile Match: `Score >= 0.88`
    *   Face Matching check: `Score >= 0.92`
    *   Document Template classification: `Distance <= 12.0`
*   **Search Filters**:
    ```python
    qdrant_client.search(
        collection_name="voice_fingerprints",
        query_vector=target_voice_embedding,
        query_filter=models.Filter(
            must=[
                models.FieldCondition(
                    key="carrier_source",
                    match=models.MatchValue(value="VOIP_VOX")
                )
            ]
        ),
        limit=5
    )
    ```

---

## SECTION 7: AI Services Design

AI worker nodes run within isolated containers, coordinating with the Triton server cluster.

```
[Incoming Media Segment]
        │
        ▼ (Preprocessing)
[Acoustic Filters / Image Normalization]
        │
        ▼ (Inference Queue)
[Triton Server: TensorRT INT8 models]
        │
        ▼ (Postprocessing)
[Grad-CAM Overlays / Confidence scaling]
```

### 7.1 Real-Time Voice Scam Detection Service
*   **Input**: 16kHz mono PCM audio streams, split into 5-second overlapping segments.
*   **Output**: Voice clone classification rating, matched voiceprint, and transcription.
*   **Pipeline**:
    1. *Preprocessing*: Apply background noise reduction filters and extract log-mel spectrogram features.
    2. *Inference*: Route data to Triton. Run Wav2Vec2 for voice feature generation, and fine-tuned ECAPA-TDNN models for speaker checks.
    3. *Postprocessing*: Compare speaker coordinates against Qdrant collections.
*   **Caching**: Save processed voice embeddings in Redis for 10 minutes to verify speaker consistency.
*   **GPU Allocations**: Executed on NVIDIA T4 clusters with dynamic batching window set to 50ms.

### 7.2 Deepfake Analysis Service
*   **Input**: Video stream (H.264 wrapper format).
*   **Output**: Forgery probability index and facial landmark anomaly coordinates.
*   **Pipeline**:
    1. *Preprocessing*: Split video files into frames, using MTCNN to detect and crop face sections.
    2. *Inference*: Run spatial classifications using EfficientNet-B4, and temporal evaluations via GRU networks.
    3. *Postprocessing*: Apply Grad-CAM to generate visual pixel anomaly heatmaps.
*   **Caching**: Cache processed video frame embeddings in Redis.
*   **GPU Allocations**: GPU-intensive. Assigned to NVIDIA A10G clusters.

### 7.3 OCR & Document Verification Service
*   **Input**: Scanned warrant/ID document images (PDF/PNG format).
*   **Output**: Extracted structural text blocks and stamp template validation flags.
*   **Pipeline**:
    1. *Preprocessing*: Normalize layout orientations and apply bilinear scaling rules.
    2. *Inference*: Run DBNet for boundary line detections, CRNN for text extractions, and ViT classifiers to check signature alignments.
    3. *Postprocessing*: Verify stamp configurations against registered database formats.
*   **Caching**: Save document hashes in Redis to skip reprocessing duplicate files.
*   **GPU Allocations**: Runs on shared GPU clusters.

---

## SECTION 8: Agent Architecture

Aegis OS agents run within LangGraph state loops, managing L1 scratchpads and MACP channels.

```
 ┌─────────────────────────────────────────────────────────────┐
 │                      Agent State Loop                       │
 ├─────────────────────────────────────────────────────────────┤
 │ Inbound MACP Message ──► State Evaluator ──► Tool Call      │
 │                                                │            │
 │ Fail ◄── Failure Policy ◄── State Validator ◄──┴            │
 └─────────────────────────────────────────────────────────────┘
```

### 8.1 Commander Agent
*   **Responsibilities**: Defines high-level case strategy, authorizes bank-hold APIs, and routes complex alerts.
*   **Internal Workflow**: Evaluates incoming reports -> Runs Tree of Thought evaluations to generate investigation plans -> Routes sub-tasks to the Supervisor Agent.
*   **Tools**: Access to IAM configuration APIs, bank hold authorization libraries, and regulatory checkers.
*   **Memory**: Retrieves legal parameters from L3 Semantic stores, caching runtime states in L1 Redis Heap databases.
*   **Message Format**: MACP signed envelopes containing task directives.
*   **Failure Recovery**: If a validation path is blocked, the agent defaults to safe states, alerts supervisor nodes, and prompts a human investigator.

### 8.2 Supervisor Agent
*   **Responsibilities**: Schedules tasks and monitors worker status configurations.
*   **Internal Workflow**: Parses plans into execution steps -> Queries registry for active specialists -> Routes tasks to execution queues.
*   **Tools**: Service registration checker, queue manager APIs, and container health monitors.
*   **Memory**: Redis-based session tracking maps.
*   **Message Format**: MACP tasks.
*   **Failure Recovery**: If a specialist worker fails or times out during execution, the Supervisor catches the exception and reschedules the task.

### 8.3 Specialist Agents (Voice, Document, Graph, Finance, Evidence)
*   **Responsibilities**: Run specialized tasks (e.g. video checks, transaction traces, file hashing).
*   **Internal Workflow**: Consume tasks -> Verify inputs -> Call specialized Triton models -> Save outputs back to case databases.
*   **Tools**: Triton inference connectors, Qdrant search interfaces, cypher query builders, and HSM signing hooks.
*   **Memory**: Session tracking variables.
*   **Message Format**: Signed MACP envelopes.
*   **Failure Recovery**: Handled by Supervisor policies.

---

## SECTION 9: API Gateway (Go Engine)

Primary gateway manages route mappings, JWT authentications, rate-limit policies, and TLS handshakes.

```
[Public User Request]
        │
        ▼ (TLS 1.3 Handshake)
[Go API Gateway Router]
        │
        ├─► [JWT Validation Filter]
        │
        ├─► [Rate-Limiting (Token Bucket)]
        │
        └─► [gRPC Service Dispatcher]
```

### 9.1 Authentication & JWT Verification
*   Requests must include headers: `Authorization: Bearer <JWT_TOKEN>`.
*   The gateway decodes JWT header claims locally using public keys retrieved from Keycloak endpoints.
*   Claims require: `iss` matching Keycloak configuration, and active authorization tags (e.g. `ROLE_INVESTIGATOR`).

### 9.2 Rate Limiting
*   Rate limiting uses a **Token Bucket** algorithm configured in Redis.
*   **Rate Limits**:
    *   Citizen Endpoints: 10 requests per minute per IP address.
    *   Forensic Investigation Workspace: 120 requests per minute per User ID.
    *   Incoming Bank/Telecom API Nodes: 1,000 requests per minute per Tenant Key.
*   **Redis Key**: `rate:limit:ip:<ip_address>` or `rate:limit:user:<user_uuid>`.

### 9.3 Request Validation & Routing
*   The gateway checks payloads against JSON Schemas before forwarding them to backend services.
*   Requests are routed to internal microservices via gRPC using a round-robin load-balancing configuration.

---

## SECTION 10: REST APIs Spec

All REST endpoints are documented with parameters, validations, and error codes.

| Method | Endpoint | Description | Auth Role | Status Codes |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/login` | Validates MFA parameters. Returns access tokens. | Public | `200 OK`, `401 Unauthorized` |
| `POST` | `/api/v1/complaints/submit` | Submits a case report. | Public / Citizen | `201 Created`, `400 Bad Request` |
| `GET` | `/api/v1/cases` | Lists cases. Supports filters. | `ROLE_INVESTIGATOR` | `200 OK`, `403 Forbidden` |
| `GET` | `/api/v1/cases/{id}` | Returns case details and timeline logs. | `ROLE_INVESTIGATOR` | `200 OK`, `404 Not Found` |
| `POST` | `/api/v1/verify/media` | Submits files for deepfake or document check. | Citizen / Police | `202 Accepted`, `413 Payload Too Large` |
| `POST` | `/api/v1/integrations/bank/hold` | Requests an automated temporary account freeze. | `ROLE_SUPERVISOR` | `200 OK`, `422 Unprocessable` |
| `POST` | `/api/v1/chat/query` | Submits query to assistant. | `ROLE_INVESTIGATOR` | `200 OK`, `503 Service Unavailable` |

### Sample Payload: `/api/v1/complaints/submit`
```json
{
  "reporter_phone": "+919845012345",
  "suspect_phone": "+919845099999",
  "report_text": "Received a call from suspect claiming to be national police demanding account transfers.",
  "occurred_at": "2026-07-15T02:27:00Z"
}
```

---

## SECTION 11: Message Queue (Kafka Design)

Kafka coordinates event streams between microservices and agents.

```
                   [Ingestion Gateways]
                             │
                             ▼
                    ┌─────────────────┐
                    │  Kafka Ingest   │
                    │   Topic Logs    │
                    └────────┬────────┘
                             │
         ┌───────────────────┼───────────────────┐
         ▼                   ▼                   ▼
 ┌───────────────┐   ┌───────────────┐   ┌───────────────┐
 │ scam.ai.eval  │   │scam.graph.sync│   │  scam.alerts  │
 └───────────────┘   └───────────────┘   └───────────────┘
```

### 11.1 Topic Specifications
*   **Partition Key Strategy**: Key by `case_uuid` to ensure related events route to the same partition.
*   **Retention Configuration**: Clean-up policies set to delete older logs, matching retention target metrics:
    *   `scam.ingest.stream`: 3 partitions, retention = 72 hours.
    *   `scam.ai.eval`: 6 partitions, retention = 24 hours.
    *   `scam.graph.sync`: 3 partitions, retention = 48 hours.
    *   `scam.alerts.dispatch`: 3 partitions, retention = 12 hours.

### 11.2 DLQ & Retry Design
*   If consumption fails, events are published to retry topics (`scam.case.status.retry-1`) with a 5-second backoff delay.
*   After 3 failures, events are moved to Dead Letter Queue (DLQ) topics (`scam.case.status.dlq`) for administrator inspection.

---

## SECTION 12: Redis Configurations

Redis coordinates transient parameters, session tokens, rate limits, and locking rules.

```
 L1 Cache: Redis Hash (TTL 5m)  ──► Session validation checks
 Redis Sorted Set (ZSET)        ──► Threat priority alerts queue
 Redis Pub/Sub                  ──► Real-time WebSocket sync
 Redlock Algorithm              ──► Hold API execution locks
```

### 12.1 Cache Strategy
*   **L1 Session Storage**: Active investigator authentication tokens are cached in Redis Hash structures (`session:user:<user_uuid>`) with a TTL set to 30 minutes.
*   **Priority Alerts Queue**: High-urgency alert updates route through Redis Sorted Sets (ZSET) using incident epoch timestamps as scores, prioritizing critical runs.

### 12.2 Distributed Locking (Redlock)
To prevent duplicate processing of bank hold actions, services must acquire a Redlock key before calling external banking APIs:
*   *Key name*: `lock:hold:account:<account_hash>`
*   *Expiry time*: 15 seconds.
*   *Acquisition loop*: Retry every 500ms up to 3 times, returning transactional error codes if locks are blocked.

---

## SECTION 13: Security Design

Security controls enforce role scopes, encrypt transaction records, and preserve evidence logs.

```
                    ┌───────────────────────────────┐
                    │        Go API Gateway         │
                    └───────────────┬───────────────┘
                                    │ (mTLS handshakes)
         ┌──────────────────────────┼──────────────────────────┐
         ▼                          ▼                          ▼
 ┌───────────────┐          ┌───────────────┐          ┌───────────────┐
 │ Keycloak Auth │          │ HSM Key Vault │          │   Timescale   │
 │ RBAC/ABAC check│         │AES-256-GCM dec│          │ Tamper Audit  │
 └───────────────┘          └───────────────┘          └───────────────┘
```

### 13.1 Encryption
*   **In-Transit**: Mutual TLS 1.3 configurations required on all microservice and database connections.
*   **At-Rest**: Table columns containing personally identifiable information (PII) use AES-256-GCM encryption before writing. Keys are managed by HashiCorp Vault.

### 13.2 Evidence Verification (Chain of Custody)
*   Uploaded files generate unique SHA-256 hashes inside the DEIL gateway.
*   Metadata structures (hash, author, location, timestamp) are signed using HSM keys, writing the metadata certificate back to TimescaleDB.

---

## SECTION 14: Deployment Design

The platform deployed on managed Kubernetes clusters, with auto-scaling rules based on CPU/Memory usage.

```
                 ┌─────────────────────────────┐
                 │    AWS Application Load     │
                 │          Balancer           │
                 └──────────────┬──────────────┘
                                │
                                ▼
                 ┌─────────────────────────────┐
                 │     Kubernetes Ingress      │
                 └──────────────┬──────────────┘
                                │
         ┌──────────────────────┴──────────────────────┐
         ▼                                             ▼
 ┌───────────────┐                             ┌───────────────┐
 │ CPU Pod Pool  │                             │ GPU Pod Pool  │
 │ (Go APIs,     │                             │ (FastAPI AI,  │
 │ LangGraph)    │                             │ Triton core)  │
 └───────────────┘                             └───────────────┘
```

### 14.1 Kubernetes Deployment Configurations
*   **Pods Separation**: Go application containers run on CPU node pools, while FastAPI AI wrappers and Triton inference engines execute on GPU node pools.
*   **Horizontal Pod Autoscaling (HPA)**:
    *   CPU Nodes: Target scaling threshold set to 75% CPU load.
    *   GPU Nodes: Scale out based on request queue size metrics.

### 14.2 Network Routing & Ingress
*   External traffic routes through an AWS Application Load Balancer (ALB) directly to the gateway cluster.
*   Internal services use mutual TLS (mTLS) configurations managed by the Istio service mesh layer.

---

## SECTION 15: Testing Design

The testing pipeline validates system performance, security controls, and classification accuracy.

```
 ┌─────────────────────────────────────────────────────────────┐
 │                       Testing Pipeline                      │
 ├─────────────────────────────────────────────────────────────┤
 │ Unit Tests ──► Integration Tests ──► API Mock ──► Triton    │
 │ (Go / Py)       (MACP Protocols)     (k6 Loads)  (A/B drift)│
 └─────────────────────────────────────────────────────────────┘
```

### 15.1 Testing Classifications
*   **Unit Tests**: Written in Go testing packages and PyTest models to verify code routines. Minimum target code coverage: 82%.
*   **Integration Tests**: Run simulated multi-agent interactions to verify MACP protocols and trace transaction updates in Neo4j.
*   **API Load Tests**: Simulated calls executed via k6 to confirm API Gateway latencies stay under 80ms at 10,000 requests per second.
*   **AI Validation Tests**: Compares model predictions against baseline test datasets, reporting validation metrics:
    *   Speech Clone Match Rate $\ge 98.1\%$
    *   Deepfake Anomaly Detection Accuracy $\ge 96.8\%$

---

## SECTION 16: Implementation Roadmap

The implementation plan is split into six development phases.

```
 Phase 1: Core Infra ──► Phase 2: Ingestion ──► Phase 3: AI Models ──► Phase 4: Agents ──► Phase 5: XAI ──► Phase 6: Scale
```

### Phase 1: Ingestion Infrastructure & Repository Setup
*   **Objective**: Initialize the monorepo structure, set up databases (PostgreSQL, Neo4j, Qdrant), configure mutual TLS, and deploy the Go API Gateway.
*   **Files**:
    *   `services/gateway/cmd/main.go`
    *   `database/migrations/`
    *   `infrastructure/docker/`
*   **Expected Output**: Gateway runs routing logic and successfully connects to PostgreSQL, Redis, and Keycloak.

### Phase 2: Case Manager & Ingestion Pipelines
*   **Objective**: Implement core case management APIs, transaction ingestion pipelines, and WORM storage configurations.
*   **Files**:
    *   `services/case-manager/internal/models/`
    *   `services/case-manager/internal/handlers/`
    *   `shared/go/crypto/`
*   **Expected Output**: Complaints submit successfully, generating case entries in PostgreSQL and publishing events to Kafka.

### Phase 3: AI Inference Services & Triton Deployments
*   **Objective**: Deploy the Triton Inference Server cluster, import model configurations, and implement preprocess wrappers.
*   **Files**:
    *   `services/ai-analyzer/app/main.py`
    *   `ai-models/speech-verification/`
    *   `ai-models/deepfake-video/`
*   **Expected Output**: Media assets submit successfully via FastAPI, executing inference on Triton and matching vector weights in Qdrant.

### Phase 4: Multi-Agent Framework & Orchestration loops
*   **Objective**: Configure LangGraph state loops, define agent configurations, and implement the mutual gRPC communication protocol (MACP).
*   **Files**:
    *   `agents/core/`
    *   `agents/commander/`
    *   `agents/supervisor/`
*   **Expected Output**: Agents communicate securely, executing plans and updating case timelines in PostgreSQL.

### Phase 5: Investigator Dashboard & Command Center UI
*   **Objective**: Build Next.js applications, integrate Cytoscape graph views, and implement live WebSocket feeds.
*   **Files**:
    *   `apps/investigator-dashboard/`
    *   `services/notification-hub/`
*   **Expected Output**: Dynamic UI updates reflect live alert streams, plotting relationships in Cytoscape charts.

### Phase 6: System Benchmarking, Security Audits, & Cluster Scale
*   **Objective**: Deploy monitoring dashboards (Prometheus, Grafana), run API load tests using k6, and audit security encryption rules.
*   **Files**:
    *   `monitoring/prometheus/`
    *   `tests/performance/`
    *   `deployment/k8s/`
*   **Expected Output**: Target deployment handles concurrent connections while maintaining latencies under 100ms.
