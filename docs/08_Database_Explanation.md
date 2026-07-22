# 08. Database Explanation: Multi-Model Storage Plane

Aegis OS deploys four distinct database systems, each optimized for specific data access patterns, query performance, and write volumes.

---

## 1. Multi-Model DB Partitioning

| Database | Primary Role | Data Structure | Why It Cannot Be Replaced |
| :--- | :--- | :--- | :--- |
| **PostgreSQL** | Relational complaints logging | Structured Tables | Enforces ACID guarantees for financial hold records. |
| **Neo4j** | Transaction path analysis | Nodes & Relationships | Relational databases fail to trace multi-hop loops quickly. |
| **Qdrant** | AI vector template matching | 512D Embeddings | Fast cosine similarity search on high-dimensional vectors. |
| **Redis** | In-memory token cache | Key-Value | Reduces database read overhead for high-frequency token checks. |

---

## 2. Database Schema Details

### 2.1 PostgreSQL (TimescaleDB Relational Schema)
Stores relational logs, configuration variables, and core audit records:

```sql
CREATE TABLE complaints (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reporter_phone VARCHAR(20) NOT NULL,
    suspect_phone VARCHAR(20) NOT NULL,
    report_text TEXT NOT NULL,
    status VARCHAR(50) DEFAULT 'SUBMITTED',
    occurred_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE bank_holds (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    account_number VARCHAR(50) NOT NULL,
    bank_code VARCHAR(20) NOT NULL,
    hold_amount NUMERIC(15,2) NOT NULL,
    status VARCHAR(30) DEFAULT 'ACTIVE',
    authorized_by VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Optimize queries by indexing phone numbers and timestamps
CREATE INDEX idx_complaints_reporter_phone ON complaints(reporter_phone);
CREATE INDEX idx_complaints_occurred_at ON complaints(occurred_at DESC);
```

### 2.2 Neo4j (Graph Database Design)
Instead of tables, Neo4j maps entity nodes (e.g. BankAccount, Citizen, Device) and directional edges (e.g. OWNS, TRANSFERRED).
*   *Index Strategy*: Implements B-Tree indexes on `BankAccount.account_number` to ensure fast initial node lookups during transaction ingestion.

### 2.3 Qdrant (Vector Database Design)
*   **Collection**: `document_embeddings`.
*   **Vector Size**: 512 dimensions (LayoutLM-v3 outputs).
*   **Metric**: Cosine Similarity.
*   *Application*: Used to match uploaded documents against verified templates to detect forged layouts.

### 2.4 Redis Cache Structure
*   **Key Namespaces**:
    *   `auth:token:{jwt}`: Stores verified Keycloak session claims (TTL: 15 minutes).
    *   `rate:limit:{ip}`: Stores rate-limiting token counts.
    *   `evidence:chunks:{uploadId}`: Reassembles binary files out of temporary buffers.
