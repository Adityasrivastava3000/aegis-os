# Aegis OS: Database Package & Infrastructure Design
## Production-Ready Database Schema, Graph Ontologies, Vector Stores, and Cache Design
*Prepared by Aegis OS Systems Database Architecture Team*

---

## SECTION 1: PostgreSQL Schema (DDL Specifications)

The following scripts construct the production schema, including tables, keys, indexes, constraints, triggers, materialized views, and partition boundaries.

```sql
-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "timescaledb";

-- ==========================================
-- 1.1 TABLE: cases
-- ==========================================
CREATE TABLE cases (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(50) NOT NULL,
    severity_score NUMERIC(3,2) NOT NULL,
    investigation_confidence NUMERIC(3,2) NOT NULL DEFAULT 1.00,
    CONSTRAINT chk_status CHECK (status IN ('INITIATED', 'ANALYZING', 'INTERCEPTED', 'CLOSED')),
    CONSTRAINT chk_severity CHECK (severity_score >= 0.00 AND severity_score <= 1.00),
    CONSTRAINT chk_confidence CHECK (investigation_confidence >= 0.00 AND investigation_confidence <= 1.00)
);

CREATE INDEX idx_cases_status_severity ON cases (status, severity_score DESC);
CREATE INDEX idx_cases_created_at ON cases (created_at DESC);

-- ==========================================
-- 1.2 TABLE: complaints
-- ==========================================
CREATE TABLE complaints (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    case_id UUID NOT NULL,
    reporter_phone VARCHAR(20) NOT NULL,
    suspect_phone VARCHAR(20) NOT NULL,
    report_text TEXT NOT NULL,
    occurred_at TIMESTAMP WITH TIME ZONE NOT NULL,
    citizen_safety_score NUMERIC(3,2) NOT NULL DEFAULT 1.00,
    CONSTRAINT fk_complaints_case FOREIGN KEY (case_id) REFERENCES cases (id) ON DELETE CASCADE,
    CONSTRAINT chk_citizen_safety CHECK (citizen_safety_score >= 0.00 AND citizen_safety_score <= 1.00)
);

CREATE INDEX idx_complaints_case_id ON complaints (case_id);
CREATE INDEX idx_complaints_suspect_phone ON complaints (suspect_phone);

-- ==========================================
-- 1.3 TABLE: evidence
-- ==========================================
CREATE TABLE evidence (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    case_id UUID NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_hash_sha256 CHAR(64) NOT NULL UNIQUE,
    worm_storage_url VARCHAR(512) NOT NULL,
    verification_status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    evidence_confidence NUMERIC(3,2) NOT NULL DEFAULT 1.00,
    hsm_signature TEXT NOT NULL,
    uploaded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_evidence_case FOREIGN KEY (case_id) REFERENCES cases (id) ON DELETE RESTRICT,
    CONSTRAINT chk_verification_status CHECK (verification_status IN ('PENDING', 'VERIFIED', 'TAMPERED')),
    CONSTRAINT chk_evidence_confidence CHECK (evidence_confidence >= 0.00 AND evidence_confidence <= 1.00)
);

CREATE INDEX idx_evidence_case_id ON evidence (case_id);
CREATE INDEX idx_evidence_hash ON evidence (file_hash_sha256);

-- ==========================================
-- 1.4 TABLE: holds
-- ==========================================
CREATE TABLE holds (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    case_id UUID NOT NULL,
    bank_code VARCHAR(20) NOT NULL,
    account_hash CHAR(64) NOT NULL,
    hold_status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    recovery_probability NUMERIC(3,2) NOT NULL DEFAULT 0.00,
    requested_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP WITH TIME ZONE,
    CONSTRAINT fk_holds_case FOREIGN KEY (case_id) REFERENCES cases (id) ON DELETE RESTRICT,
    CONSTRAINT chk_hold_status CHECK (hold_status IN ('PENDING', 'ACTIVE', 'RELEASED', 'FAILED')),
    CONSTRAINT chk_recovery_prob CHECK (recovery_probability >= 0.00 AND recovery_probability <= 1.00)
);

CREATE INDEX idx_holds_account_hash ON holds (account_hash);
CREATE INDEX idx_holds_case_id ON holds (case_id);

-- ==========================================
-- 1.5 TABLE: audit_trail (TimescaleDB Hypertable)
-- ==========================================
CREATE TABLE audit_trail (
    id BIGSERIAL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    user_id UUID NOT NULL,
    action_taken VARCHAR(100) NOT NULL,
    target_entity_id UUID,
    client_ip INET NOT NULL,
    PRIMARY KEY (id, created_at)
);

-- Convert to Hypertable partitioned by time (7 days interval)
SELECT create_hypertable('audit_trail', 'created_at', chunk_time_interval => INTERVAL '7 days');

CREATE INDEX idx_audit_user ON audit_trail (user_id, created_at DESC);

-- ==========================================
-- 1.6 TRIGGER: Update case timestamp
-- ==========================================
CREATE OR REPLACE FUNCTION update_cases_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_update_cases_timestamp
BEFORE UPDATE ON cases
FOR EACH ROW
EXECUTE FUNCTION update_cases_updated_at();

-- ==========================================
-- 1.7 MATERIALIZED VIEW: daily_threat_summary
-- ==========================================
CREATE MATERIALIZED VIEW daily_threat_summary AS
SELECT
    date_trunc('day', c.occurred_at) AS report_date,
    count(distinct c.id) AS total_complaints,
    avg(cs.severity_score) AS average_severity,
    count(distinct h.id) AS active_holds
FROM complaints c
JOIN cases cs ON c.case_id = cs.id
LEFT JOIN holds h ON h.case_id = cs.id AND h.hold_status = 'ACTIVE'
GROUP BY 1
WITH NO DATA;

CREATE UNIQUE INDEX idx_daily_threat_summary_date ON daily_threat_summary (report_date);
```

---

## SECTION 2: Entity-Relationship (ER) Diagram

The following entity-relationship diagram shows the relational mappings and connection cardinalities across core PostgreSQL tables.

```mermaid
erDiagram
    cases ||--o{ complaints : "has"
    cases ||--o{ evidence : "attaches"
    cases ||--o{ holds : "triggers"
    audit_trail }o--|| cases : "logs_changes"

    cases {
        uuid id PK
        timestamp created_at
        timestamp updated_at
        varchar status
        numeric severity_score
        numeric investigation_confidence
    }

    complaints {
        uuid id PK
        uuid case_id FK
        varchar reporter_phone
        varchar suspect_phone
        text report_text
        timestamp occurred_at
        numeric citizen_safety_score
    }

    evidence {
        uuid id PK
        uuid case_id FK
        varchar file_name
        char file_hash_sha256
        varchar worm_storage_url
        varchar verification_status
        numeric evidence_confidence
        text hsm_signature
        timestamp uploaded_at
    }

    holds {
        uuid id PK
        uuid case_id FK
        varchar bank_code
        char account_hash
        varchar hold_status
        numeric recovery_probability
        timestamp requested_at
        timestamp resolved_at
    }

    audit_trail {
        bigserial id PK
        timestamp created_at PK
        uuid user_id
        varchar action_taken
        uuid target_entity_id
        inet client_ip
    }
```

---

## SECTION 3: Neo4j Database Design

The Neo4j database manages the platform's relationship networks.

```
 (Citizen)-[:TRANSFERRED_TO]->(Account)-[:LAYERED_TO]->(Account)
     ▲                                                ▲
  [LOGGED_IN]                                     [LOGGED_IN]
     │                                                │
 (Device)                                          (Device)
```

### 3.1 Constraints & Schema Initialization
```cypher
// Create Unique Constraints
CREATE CONSTRAINT UNIQUE_CITIZEN_UUID IF NOT EXISTS
FOR (c:Citizen) REQUIRE c.uuid IS UNIQUE;

CREATE CONSTRAINT UNIQUE_ACCOUNT_HASH IF NOT EXISTS
FOR (a:Account) REQUIRE a.hash IS UNIQUE;

CREATE CONSTRAINT UNIQUE_PHONE_HASH IF NOT EXISTS
FOR (p:Phone) REQUIRE p.number_hash IS UNIQUE;

CREATE CONSTRAINT UNIQUE_DEVICE_HASH IF NOT EXISTS
FOR (d:Device) REQUIRE d.fingerprint_hash IS UNIQUE;

// Create Performance Indexes
CREATE INDEX INDEX_ACCOUNT_RISK IF NOT EXISTS
FOR (a:Account) ON (a.risk_index);

CREATE INDEX INDEX_PHONE_STATUS IF NOT EXISTS
FOR (p:Phone) ON (p.whitelist_flag);
```

### 3.2 Graph Analysis Queries

#### 3.2.1 Cypher: Trace Shortest Money Route Path (max 6 hops)
```cypher
MATCH (origin:Account {hash: $origin_hash}), (suspect:Account {hash: $suspect_hash})
MATCH path = shortestPath((origin)-[:TRANSFERRED_TO|:LAYERED_TO*1..6]->(suspect))
RETURN path, 
       [node IN nodes(path) | node.hash] AS path_nodes, 
       [rel IN relationships(path) | rel.amount] AS hop_amounts;
```

#### 3.2.2 Cypher: Community Detection (High-Degree Transaction Clustering)
```cypher
MATCH (a:Account)-[r:TRANSFERRED_TO]->(b:Account)
WITH a, b, sum(r.amount) AS total_value
WHERE total_value > 10000
RETURN a.hash AS source_mule, 
       b.hash AS target_mule, 
       total_value, 
       gds.alpha.degree.write({nodeQuery:'Account', relationshipQuery:'TRANSFERRED_TO', writeProperty:'degree'}) AS centrality;
```

#### 3.2.3 Cypher: Fraud Ring Loop Detection (Circular Smurfing Paths)
```cypher
MATCH path = (a:Account)-[:TRANSFERRED_TO*3..5]->(a)
WHERE ALL(rel IN relationships(path) WHERE rel.timestamp > datetime() - duration('H24'))
RETURN path, 
       [node IN nodes(path) | node.hash] AS loop_nodes, 
       length(path) AS loop_hops;
```

---

## SECTION 4: Qdrant Vector Store Design

Qdrant hosts the platform's high-dimensional biometrics and template libraries.

```
 ┌─────────────────────────────────────────────────────────────┐
 │                         Qdrant Core                         │
 ├─────────────────────────────────────────────────────────────┤
 │ collection: face_embeddings (vector: 512, metric: Cosine)   │
 │ collection: voice_fingerprints (vector: 512, metric: Cosine)│
 │ collection: doc_templates (vector: 768, metric: Euclidean)  │
 └─────────────────────────────────────────────────────────────┘
```

### 4.1 Collection Deployment Specifications

#### Collection: `voice_fingerprints`
```json
{
  "vectors": {
    "size": 512,
    "distance": "Cosine"
  },
  "hnsw_config": {
    "m": 16,
    "ef_construct": 100,
    "full_scan_threshold": 10000
  },
  "optimizers_config": {
    "default_segment_number": 2
  }
}
```

#### Collection: `face_embeddings`
```json
{
  "vectors": {
    "size": 512,
    "distance": "Cosine"
  },
  "hnsw_config": {
    "m": 16,
    "ef_construct": 128
  }
}
```

#### Collection: `doc_templates`
```json
{
  "vectors": {
    "size": 768,
    "distance": "Euclidean"
  }
}
```

### 4.2 Payload Configurations
*   `voice_fingerprints`: `{ "suspect_uuid": "Keyword", "scam_family": "Keyword", "voice_carrier": "Keyword", "created_at": "Integer" }`
*   `face_embeddings`: `{ "case_id": "Keyword", "extracted_frame": "Integer" }`
*   `doc_templates`: `{ "template_name": "Keyword", "is_forgery": "Bool", "extracted_ocr_hashes": "Keyword[]" }`

### 4.3 Retention Policies
Qdrant indices are mapped directly to SSD nodes, keeping records for 180 days. Older profiles are archived to cold-tier S3 storage arrays and removed from RAM.

---

## SECTION 5: Redis Cache & Session Configuration

Redis coordinates transient UI sessions, rate limits, WebSocket routing keys, and transaction holds.

```
 L1 Cache: Redis Hash (TTL 5m)  ──► Session validation checks
 Redis Sorted Set (ZSET)        ──► Threat priority alerts queue
 Redis Pub/Sub                  ──► Real-time WebSocket sync
 Redlock Algorithm              ──► Hold API execution locks
```

### 5.1 Key Namespace Directory

| Key pattern | Storage Type | TTL | Purpose |
| :--- | :--- | :--- | :--- |
| `session:user:<user_uuid>` | Hash | `30 minutes` | Active investigator authentication tokens. |
| `rate:limit:ip:<ip_address>` | String | `1 minute` | Token bucket IP tracking variables. |
| `lock:hold:account:<account_hash>` | String | `15 seconds` | Redlock verification keys. |
| `alerts:priority:queue` | Sorted Set | None | Threat alerts sorted by timestamp. |
| `websocket:route:<channel_id>` | String | `1 hour` | WebSocket route endpoints registry. |

### 5.2 Distributed Locks implementation (Redlock Algorithm)
To prevent duplicate processing of bank hold actions, services must acquire a Redlock key before calling external banking APIs:

```go
package redis

import (
	"context"
	"time"
	"github.com/go-redis/redis/v8"
)

var ctx = context.Background()

func AcquireHoldLock(rdb *redis.Client, accountHash string) (bool, error) {
	lockKey := "lock:hold:account:" + accountHash
	// Set NX (Not Exists) with a 15-second TTL
	success, err := rdb.SetNX(ctx, lockKey, "LOCKED", 15*time.Second).Result()
	if err != nil {
		return false, err
	}
	return success, nil
}

func ReleaseHoldLock(rdb *redis.Client, accountHash string) error {
	lockKey := "lock:hold:account:" + accountHash
	return rdb.Del(ctx, lockKey).Err()
}
```

---

## SECTION 6: Apache Kafka Queue Configurations

Kafka streams incident events and verification updates between services.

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

### 6.1 Topic Specifications

```ini
# topic: scam.ingest.stream
partitions=3
replication-factor=3
min.insync.replicas=2
retention.ms=259200000 # 72 hours
compression.type=snappy

# topic: scam.ai.eval
partitions=6
replication-factor=3
min.insync.replicas=2
retention.ms=86400000 # 24 hours

# topic: scam.graph.sync
partitions=3
replication-factor=3
min.insync.replicas=2
retention.ms=172800000 # 48 hours

# topic: scam.alerts.dispatch
partitions=3
replication-factor=2
min.insync.replicas=1
retention.ms=43200000 # 12 hours
```

### 6.2 Retry & Dead Letter Queue (DLQ) Pipeline
*   **Retry Pipeline**: If event processing fails, messages are routed to retry topics (`scam.ai.eval.retry-1`) with a 5-second backoff.
*   **DLQ Pipeline**: If processing fails three times, messages are moved to the DLQ topic (`scam.ai.eval.dlq`) to alert operators.

---

## SECTION 7: Object Storage (WORM Infrastructure)

Evidence files are stored on secure WORM (Write Once, Read Many) object storage nodes to maintain a tamper-evident chain of custody.

```
[Evidence Upload Stream] ──► [SHA-256 Engine] ──► [Signed Audit Log] ──► [WORM Bucket]
```

### 7.1 Directory Layout
```
worm-vault-bucket/
├── cases/
│   ├── {case_uuid}/
│   │   ├── docs/
│   │   │   ├── forged_warrant_SHA256.pdf
│   │   │   └── fake_invoice_SHA256.png
│   │   ├── audio/
│   │   │   └── cloned_speech_SHA256.wav
│   │   └── video/
│   │       └── deepfake_call_SHA256.mp4
│   └── audit_logs/
│       └── custody_chain_log.json
```

### 7.2 Versioning & Security Controls
*   **Bucket Versioning**: Enabled. Modified files generate new versions rather than overwriting existing records.
*   **Object Locking**: Active in compliance mode. Objects cannot be deleted or modified by any user role (including administrators) for 7 years.
*   **Encryption**: Object volumes use AES-256 server-side encryption. Key management is handled by HashiCorp Vault.

---

## SECTION 8: Backup Strategy & Disaster Recovery

The backup strategy uses automated schedules to capture consistent database states and minimize downtime.

```
                    ┌───────────────────────────────┐
                    │      Backup Coordinator       │
                    └───────────────┬───────────────┘
                                    │
         ┌──────────────────────────┼──────────────────────────┐
         ▼                          ▼                          ▼
 ┌───────────────┐          ┌───────────────┐          ┌───────────────┐
 │ PostgreSQL    │          │  Neo4j Backup │          │ Object Sync   │
 │ Daily pg_dump │          │ Admin Backup  │          │ cross-Region  │
 └───────────────┘          └───────────────┘          └───────────────┘
```

### 8.1 Automated Backup Schedule
*   **Daily**:
    *   *PostgreSQL*: Run logical schema backups using `pg_dump` at 02:00 UTC.
    *   *Neo4j*: Execute database snapshot backups using `neo4j-admin backup`.
*   **Weekly**:
    *   *PostgreSQL*: Run full physical backups using `pg_basebackup`.
    *   *Qdrant*: Export snapshots using the `/snapshots` endpoint.
*   **Monthly**:
    *   Full offline archive of databases stored on cold-tier S3 storage arrays.

### 8.2 Disaster Recovery (DR) Pipeline
*   **Target Metrics**: Recovery Time Objective (RTO) of `< 15 minutes` and Recovery Point Objective (RPO) of `< 1 minute`.
*   **Replica Strategy**: Cross-region read replicas synchronize updates continuously. If the primary zone fails, the DNS gateway promotes the target replica node within 60 seconds.

### 8.3 PostgreSQL Daily Backup Script
```bash
#!/bin/bash
# pg_backup.sh
BACKUP_DIR="/var/backups/postgres"
S3_BUCKET="s3://aegis-database-backups/postgres"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_FILE="${BACKUP_DIR}/aegis_prod_${TIMESTAMP}.sql.gz"

echo "Starting logical database backup..."
pg_dump -h localhost -U db_admin -d aegis_db | gzip > "${BACKUP_FILE}"

if [ $? -eq 0 ]; then
    echo "Backup completed successfully. Uploading to S3..."
    aws s3 cp "${BACKUP_FILE}" "${S3_BUCKET}/aegis_prod_${TIMESTAMP}.sql.gz"
    echo "Upload completed."
    rm -f "${BACKUP_FILE}"
else
    echo "PG backup failed."
    exit 1
fi
```

### 8.4 Neo4j Automated Backup Script
```bash
#!/bin/bash
# neo4j_backup.sh
BACKUP_DIR="/var/backups/neo4j"
S3_BUCKET="s3://aegis-database-backups/neo4j"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")

echo "Starting physical graph database backup..."
neo4j-admin database backup --to-path="${BACKUP_DIR}/neo4j_${TIMESTAMP}" neo4j

if [ $? -eq 0 ]; then
    echo "Graph backup completed. Compressing folder..."
    tar -czf "${BACKUP_DIR}/neo4j_${TIMESTAMP}.tar.gz" -C "${BACKUP_DIR}" "neo4j_${TIMESTAMP}"
    aws s3 cp "${BACKUP_DIR}/neo4j_${TIMESTAMP}.tar.gz" "${S3_BUCKET}/neo4j_${TIMESTAMP}.tar.gz"
    rm -rf "${BACKUP_DIR}/neo4j_${TIMESTAMP}" "${BACKUP_DIR}/neo4j_${TIMESTAMP}.tar.gz"
    echo "Upload completed."
else
    echo "Neo4j backup failed."
    exit 1
fi
```

---

## SECTION 9: Data Lifecycle & Retention Logic

The lifecycle engine monitors database volumes to optimize storage usage and clear expired records.

```
 Hot Tier (SSD, Memory) ──► 90 Days active COMPLETED cases
 Warm Tier (HDD, Compress) ──► Compress TimescaleDB tables (1 Year)
 Cold Tier (S3 Glacier) ──► Export archive partitions (7 Years)
 Deletion Policy ──► Purge files and clear indices
```

### 9.1 Storage Allocation Mappings
*   **Hot Tier**: Active database memory stores 90 days of transactions in TimescaleDB chunks on local SSD nodes.
*   **Warm Tier**: Chunks aged $> 90$ days are compressed using TimescaleDB compression policies on HDD storage systems.
*   **Cold Tier**: Case files closed for over 1 year are exported to parquet format, stored on S3, and kept for 7 years.

### 9.2 Deletion & Retention Engine
*   **Audit Trail Logs**: Retained in hypertable partitions for 3 years, then pruned weekly.
*   **Biometrics Indices**: Voice and face embedding vectors are removed from Qdrant if their corresponding case record is closed for over 1 year.
*   **Pruning Script**:
    ```sql
    -- PostgreSQL weekly pruning cron task
    DELETE FROM cases 
    WHERE status = 'CLOSED' 
      AND updated_at < NOW() - INTERVAL '1 year';
    ```

---

## SECTION 10: Performance Optimization & Capacity Planning

Capacity planning forecasts resource requirements under peak database loads.

### 10.1 Expected Record Volumes (3-Year Forecast)

| Table / Collection | Expected Rows (Year 1) | Expected Rows (Year 3) | Target Growth Rate |
| :--- | :--- | :--- | :--- |
| `cases` | 1.2 Million | 5.5 Million | 120% / Year |
| `complaints` | 2.5 Million | 12.0 Million | 130% / Year |
| `evidence` | 4.0 Million | 18.0 Million | 110% / Year |
| `audit_trail` | 120.0 Million | 550.0 Million | 150% / Year |
| `voice_fingerprints` | 50,000 vectors | 250,000 vectors | 100% / Year |

### 10.2 Database Connection Pools & Sizing
*   **PostgreSQL**: Connection pool limits are set to 500 active threads using PGBouncer.
*   **Redis**: Connection pooling limit set to 2,000 concurrent threads.

### 10.3 Scaling Architecture
*   **PostgreSQL**: Deployed as an active primary database with two read replica nodes. Search queries are automatically routed to the replica nodes.
*   **Neo4j**: Deployed as a three-node cluster using Raft consensus protocols to coordinate graph updates.
*   **Qdrant**: Deployed as a distributed cluster using HNSW indices and payload partitions to optimize vector searches.
