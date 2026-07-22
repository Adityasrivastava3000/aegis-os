# Aegis OS: Graph Intelligence Service

This backend service manages the National Fraud Graph. It interfaces directly with Neo4j, synchronizes nodes/edges from Kafka queues, caches neighbor lists in Redis, and runs risk propagation and shortest-path analytics.

---

## 1. Development & Dependencies
* **Language**: Go 1.24
* **Graph DB**: Neo4j (Enterprise/Community Edition)
* **Cache**: Redis (`graph:neighbors:<uuid>` and `graph:path:<uuid>`)
* **Event Broker**: Kafka (`segmentio/kafka-go`)
* **Metrics**: Prometheus & OpenTelemetry.

---

## 2. Dynamic Graph Routing APIs
Endpoints prefix URL: `http://localhost:8083/api/v1/graph`:
* `POST /entity`: Creates a new entity node (Citizen, Device, Account, Location, Phone, etc.).
* `POST /relationship`: Creates connections between nodes (`TRANSFERRED_TO`, `USES`, `CALLED`, etc.).
* `GET /neighbors`: Retrieves a list of neighbors for a node. JSON returns nodes/edges configurations optimized for Cytoscape.js and D3.js.
* `GET /path`: Identifies the shortest path (e.g. transfer path hops) between start/end nodes.
* `GET /risk`: Propagates risk scores across payment vectors.

---

## 3. Local Execution

### Step 1: Ensure Neo4j, Redis, and Kafka are running
```bash
docker compose up -d neo4j redis kafka
```

### Step 2: Build and run the service
```bash
make build
make run
```
