# Database Architecture & Storage Specification: Aegis OS

Aegis OS deploys four specialized database systems, each chosen to match specific access patterns, query performance, and data models.

---

## 1. Storage Overview

| Database System | Data Model | Primary Responsibilities |
| :--- | :--- | :--- |
| **PostgreSQL (TimescaleDB)** | Relational / Time-Series | Complaint records, case states, bank hold registers, and audit logs. |
| **Neo4j** | Labeled Property Graph | Entity relationships, financial transactions, multi-hop money trails, and fraud ring detection. |
| **Qdrant** | Vector Embeddings | Document layout embeddings (512D vectors) for template matching and warrant verification. |
| **Redis** | Key-Value Store | Token bucket rate limiters, session claim caches, and file upload chunk buffering. |

---

## 2. PostgreSQL Relational Schema

```sql
-- Complaints table
CREATE TABLE complaints (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reporter_phone VARCHAR(20) NOT NULL,
    suspect_phone VARCHAR(20) NOT NULL,
    report_text TEXT NOT NULL,
    status VARCHAR(50) DEFAULT 'SUBMITTED',
    occurred_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Bank holds registry
CREATE TABLE bank_holds (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    account_number VARCHAR(50) NOT NULL,
    bank_code VARCHAR(20) NOT NULL,
    hold_amount NUMERIC(15,2) NOT NULL,
    status VARCHAR(30) DEFAULT 'ACTIVE',
    authorized_by VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Database indexes for query optimization
CREATE INDEX idx_complaints_reporter ON complaints(reporter_phone);
CREATE INDEX idx_complaints_occurred ON complaints(occurred_at DESC);
```

---

## 3. Neo4j Graph Database Schema

* **Node Labels**:
  * `Citizen`: Citizen profiles (`name`, `phone`, `city`).
  * `BankAccount`: Accounts (`account_number`, `bank_code`, `is_mule`).
  * `Device`: User devices (`imei`, `mac_address`).
* **Relationship Types**:
  * `OWNS`: `(Citizen)-[:OWNS]->(BankAccount)`
  * `HAS_DEVICE`: `(Citizen)-[:HAS_DEVICE]->(Device)`
  * `TRANSFERRED`: `(BankAccount)-[:TRANSFERRED {amount, timestamp}]->(BankAccount)`

---

## 4. Qdrant Vector Store Collection

* **Collection Name**: `document_embeddings`
* **Vector Dimension**: 512 (LayoutLM-v3 output representation)
* **Distance Metric**: Cosine Similarity
* **Purpose**: Measures similarity between uploaded warrants/documents and genuine templates to spot layout forgeries.

---

## 5. Redis Caching Namespaces

* `auth:token:{jwt}`: Keycloak session claims cache (TTL: 15 mins).
* `rate:limit:{ip}`: Request token bucket states for IP throttling.
* `evidence:chunks:{uploadId}`: Temporary byte buffer storage for chunked uploads.
