# Aegis OS: Case Manager Service

This backend service manages cases, timelines, and complaint histories. It implements the database storage patterns, publishes status events to Kafka topics, and handles Redis cache invalidations.

---

## 1. Development & Dependencies
* **Language**: Go 1.24
* **SQL Driver**: `lib/pq` (PostgreSQL client)
* **Caching**: Redis client (Cache keys template: `case:summary:<uuid>`)
* **Event Broker**: Kafka (`segmentio/kafka-go`)
* **Metrics & Tracing**: Prometheus & OpenTelemetry instrumentation.

---

## 2. API Endpoints
All API endpoints map to prefix `http://localhost:8081/api/v1`:
* `POST /cases`: Creates a new case file.
* `GET /cases`: Lists all cases.
* `GET /cases/:id`: Fetches single case.
* `PUT /cases/:id`: Updates case metadata (implements optimistic locking).
* `PATCH /cases/:id/status`: Updates status.
* `PATCH /cases/:id/priority`: Updates severity index.
* `POST /cases/:id/assign`: Assigns cases to target investigator UUIDs.
* `POST /cases/:id/timeline`: Logs events.
* `GET /cases/:id/timeline`: Lists case timeline events.
* `POST /cases/:id/notes`: Adds note logs.
* `DELETE /cases/:id`: Deletes cases.

---

## 3. Storage & Infrastructure
* **Primary DB**: PostgreSQL (`cases`, `complaints`, `evidence`, `holds`, `timelines`, `notes`).
* **Cache**: Redis. Eviction strategy = 5-minute TTL.
* **Queues**: Kafka (publishes transactions to `scam.case.status` topic).

---

## 4. Running Locally

### Step 1: Ensure Postgres, Redis, and Kafka are running
```bash
docker compose up -d postgres redis kafka
```

### Step 2: Build and run the service
```bash
make build
make run
```
