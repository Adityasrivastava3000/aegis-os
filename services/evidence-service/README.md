# Aegis OS: Digital Evidence Intelligence Layer (DEIL)

This backend service manages evidence files ingestion, encryption, integrity checks, and custody logging. It implements chunk-based multipart uploads, encrypts segments using AES-256-GCM, reassembles files, generates SHA-256 hashes, stores items on S3 compatible MinIO instances, and tracks custody trails.

---

## 1. Development & Dependencies
* **Language**: Go 1.24
* **Database**: PostgreSQL (tables: `evidence`, `chain_of_custody`)
* **Storage**: MinIO (S3 SDK wrapper, configures object versioning and locks)
* **Encryption**: AES-256-GCM
* **Broker**: Kafka (updates `scam.evidence.status` topic)

---

## 2. Ingestion & Upload Flow
1. **Init Session (`POST /upload/init`)**: Registers file parameters, returns upload session tokens.
2. **Upload Chunk (`PUT /upload/:id/chunk`)**: Uploads binary file segments. Data is encrypted using AES-256-GCM before writing to the Redis cache.
3. **Complete Upload (`POST /upload/:id/complete`)**: Reassembles data, checks SHA-256 signatures, uploads files to WORM S3 buckets, and updates PostgreSQL database registers.

---

## 3. REST API Interface
All endpoints route via `http://localhost:8082/api/v1/evidence`:
* `POST /upload/init`: Prepares chunk uploads.
* `PUT /upload/:id/chunk`: Uploads binary segments.
* `POST /upload/:id/complete`: Reassembles and uploads files.
* `GET /:id`: Fetches case file records.
* `GET /:id/metadata`: Returns metadata details.
* `GET /:id/download`: Returns temporary signed download S3 URLs (15-minute validity).
* `POST /:id/verify`: Recalculates file hash signatures to audit custody integrity.
* `DELETE /:id`: Prunes evidence databases and S3 volumes.
* `GET /case/:caseId`: Lists evidence files associated with target case UUIDs.

---

## 4. Local Execution

### Step 1: Ensure Postgres, Redis, Kafka, and MinIO are running
```bash
docker compose up -d postgres redis kafka keycloak
```

### Step 2: Build and run the service
```bash
make build
make run
```
