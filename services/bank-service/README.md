# Aegis OS: Banking Intelligence & Intervention Service (BIIS)

This Go microservice provides NPCI-abstraction wrappers, coordinates account/UPI validations across SBI/HDFC providers, runs transaction velocity anomaly scoring (Risk Engine), and deploys freeze commands to partner gateways.

---

## 1. Development & Dependencies
* **Language**: Go 1.24
* **Database**: PostgreSQL (tables: `bank_accounts`, `bank_transactions`, `freeze_requests`)
* **Cache**: Redis (`bank:verify:<bank_code>:<number>`)
* **Event Broker**: Kafka (`segmentio/kafka-go` consuming risk updates and case events)
* **Metrics**: Prometheus & OpenTelemetry.

---

## 2. API Endpoints
Default port: `8087` (metrics exposed on path `/metrics`):
* `POST /api/v1/bank/verify-account`: Queries NPCI abstraction layer to verify target holder names.
* `POST /api/v1/bank/freeze-account`: Freezes bank transactions.
* `GET /api/v1/bank/risk/:accountId`: Returns composite account risk scores (velocity check, known mules).

---

## 3. Local Execution

### Step 1: Ensure Postgres, Redis, and Kafka are running
```bash
docker compose up -d postgres redis kafka
```

### Step 2: Build and run the service
```bash
make build
make run
```
