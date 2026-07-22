# Aegis OS: Notification Service

This Go microservice processes real-time alert broadcasts. It consumes transaction updates from Kafka topics, manages client WebSocket connections sorted by role channel directories (Citizen, Police, Command Center, Bank), and handles local Redis Pub/Sub caches.

---

## 1. Development & Dependencies
* **Language**: Go 1.24
* **WebSocket Framework**: Gorilla WebSockets
* **Queue**: Kafka (`segmentio/kafka-go` consuming case status topics)
* **Metrics**: Prometheus & OpenTelemetry.

---

## 2. API & Subscription Methods
Default port: `8086` (metrics exposed on `/metrics` endpoint):
* `GET /api/v1/notifications/connect?role=<ROLE>&client_id=<ID>`: Handshake path upgrading standard connections to WebSocket channels. Supported roles: `CITIZEN`, `POLICE`, `COMMAND_CENTER`, `BANK`.
* `POST /api/v1/notifications/send`: Routes messages directly to specific recipient IDs.
* `POST /api/v1/notifications/broadcast`: Publishes messages to all active clients.

---

## 3. Local Execution

### Step 1: Ensure Kafka is running
```bash
docker compose up -d kafka
```

### Step 2: Build and run the service
```bash
make build
make run
```
