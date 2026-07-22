# Deployment & Production Operations Guide: Aegis OS

This guide outlines containerization strategies, Kubernetes deployment configurations, environment variables, monitoring setups, and backup operations for Aegis OS.

---

## 1. Containerization & Docker Builds

All backend microservices are packaged into multi-stage Docker containers to minimize build sizes and reduce security risks.

### Building Docker Images Individually

```bash
# Go API Gateway
docker build -t aegis/gateway:1.0.0 -f services/gateway/Dockerfile .

# Go Case Manager
docker build -t aegis/case-manager:1.0.0 -f services/case-manager/Dockerfile .

# Python AI Inference
docker build -t aegis/ai-analysis:1.0.0 -f services/ai-analysis/Dockerfile .

# Python Agent Orchestrator
docker build -t aegis/agent-orchestrator:1.0.0 -f services/agent-orchestrator/Dockerfile .
```

---

## 2. Docker Compose Production Configuration

Run the production Docker Compose stack:
```bash
docker compose -f docker-compose.full.yml up -d
```

---

## 3. Environment Variables Reference

Key production environment parameters:

| Variable | Description | Default Value |
| :--- | :--- | :--- |
| `GATEWAY_PORT` | Go Ingress API Gateway HTTP Port | `8080` |
| `POSTGRES_HOST` | Relational PostgreSQL Host | `localhost` |
| `POSTGRES_DB` | Relational Database Name | `aegis_db` |
| `REDIS_HOST` | Redis Cache Host | `localhost` |
| `KAFKA_BROKERS` | Apache Kafka Broker List | `localhost:9092` |
| `NEO4J_URI` | Neo4j Bolt Protocol URI | `bolt://localhost:7687` |
| `QDRANT_HOST` | Qdrant Vector Store Host | `localhost` |
| `MODEL_DEVICE` | AI Inference Device (`cpu` or `cuda`) | `cuda` |

---

## 4. Monitoring & Telemetry Setup

* **Prometheus Metrics**: Available on `/metrics` endpoints for Gateway and AI services.
* **Grafana Dashboards**: Imports Prometheus metrics to visualize API latencies, CPU usage, and memory footprints.
* **Jaeger Tracing**: Microservices inject OpenTelemetry trace headers to track requests end-to-end.

---

## 5. Backup & Disaster Recovery

### PostgreSQL Relational Backup
```bash
pg_dump -h localhost -U db_admin -d aegis_db -F c -b -v -f "/backups/postgres_$(date +%F).dump"
```

### Neo4j Graph Database Backup
```bash
neo4j-admin database backup neo4j --to-path=/backups/neo4j/
```
