# Aegis OS: API Gateway Service

This microservice acts as the entry point for the Aegis OS platform, routing requests, validating inputs, checking credentials against Keycloak, tracing metrics via Prometheus, and managing rate limits via Redis.

---

## 1. Development & Dependencies
The service is written in **Go 1.24** using the following core frameworks:
* **Gin**: Web routing engine.
* **Go-Redis**: Redis client cache.
* **OpenTelemetry**: Distributed tracing.
* **Prometheus Client**: Metrics tracking.
* **Gorilla WebSockets**: WebSockets upgrader.
* **Zap**: Structured JSON logging.

---

## 2. Port and Endpoint Configuration
The gateway runs on the following default port setups:
* **API Ingress Gateway**: `8080` (endpoints prefix: `/api/v1`)
* **Prometheus Metrics Scraper**: `9090` (endpoint: `/metrics`)

### Core REST & WSS Endpoints:
* `POST /api/v1/auth/login`: Authenticates credentials (returns mock session tokens).
* `POST /api/v1/complaints/submit`: Submits call reports (rate-limited via Redis Token Bucket).
* `GET /api/v1/cases`: Retrieves active cases (auth protected).
* `GET /api/v1/cases/:id`: Fetches case profiles and timelines (UUID validation active).
* `POST /api/v1/integrations/bank/hold`: Triggers transaction holds (requires `X-Aegis-Api-Key` headers).
* `GET /v1/alerts/connect`: WebSocket connection endpoint for real-time alerts.
* `GET /healthz` & `/readiness`: Health check probes.

---

## 3. Running Locally

### Step 1: Copy environment configuration
Make sure `.env` is loaded in the monorepo root containing correct Redis, Kafka, Keycloak, and Postgres connections.

### Step 2: Build and execute using Makefile tasks
```bash
# Build the binary output
make build

# Run the local application
make run
```

### Step 3: Execute tests
Ensure a local Redis instance is running (via docker-compose) to run integration tests:
```bash
make test
```

---

## 4. Docker Deployment
To build and execute the service using containerized setups:
```bash
# Build the Docker image
make docker-build

# Run the Docker container
make docker-run
```
