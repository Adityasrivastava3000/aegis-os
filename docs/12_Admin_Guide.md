# 12. Admin Guide: Production Ops & Deployments

This document outlines the deployment architectures, environmental parameters, Docker compose variables, and logging setups for Aegis OS.

---

## 1. System Environment Parameters

Internal services are configured using environment variables. Below are key properties:

```ini
# Gateway Ingress Configuration
PORT=8080
ENV=production
JWT_SECRET=super_secure_jwt_secret_token_key_here
KEYCLOAK_URL=http://keycloak:8080
REDIS_URL=redis://redis:6379/0

# Case Manager Database Configuration
POSTGRES_DB=aegis_db
POSTGRES_USER=aegis_admin
POSTGRES_PASSWORD=secure_postgres_pass
POSTGRES_HOST=postgres
POSTGRES_PORT=5432

# Event Broker Queue configuration
KAFKA_BROKERS=kafka:9092
KAFKA_GROUP_ID=aegis-services

# Neo4j Graph Database configuration
NEO4J_URI=bolt://neo4j:7687
NEO4J_USER=neo4j
NEO4J_PASSWORD=secure_neo4j_pass

# AI Multi-Modal model configurations
MODEL_DEVICE=cuda
QDRANT_HOST=qdrant
QDRANT_PORT=6333
```

---

## 2. Docker Orchestration

Aegis OS services are packaged into Docker containers. The platform runs a main compose structure:

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: aegis_db
      POSTGRES_USER: aegis_admin
      POSTGRES_PASSWORD: secure_postgres_pass
    ports:
      - "5432:5432"

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

  neo4j:
    image: neo4j:5-community
    environment:
      NEO4J_AUTH: neo4j/secure_neo4j_pass
    ports:
      - "7687:7687"
      - "7474:7474"

  kafka:
    image: confluentinc/cp-kafka:7.4.0
    ports:
      - "9092:9092"

  gateway:
    build:
      context: ./services/gateway
    ports:
      - "8080:8080"
    depends_on:
      - redis
      - keycloak
```

---

## 3. Logs & Observability

1.  **Central Logs (Zap Logger)**: Services format logs as structured JSON to stdout for collection by tools like Fluentbit.
2.  **OpenTelemetry Trace Logs (Jaeger)**: Traces requests as they travel from the gateway to downstream databases.
3.  **Metrics Export (Prometheus)**:
    *   REST endpoints publish metrics on `/metrics`.
    *   Tracks CPU usage, active WebSocket connections, and latency spikes.

---

## 4. Backups & Recovery Plans

### 4.1 PostgreSQL Databases
Run periodic pg_dump commands to back up relational case records:
```bash
pg_dump -h localhost -U aegis_admin -d aegis_db -F c -b -v -f "/backups/postgres_aegis_$(date +%F).dump"
```

### 4.2 Neo4j Graph Databases
Run Neo4j backup commands to capture active transaction graph networks:
```bash
neo4j-admin database backup neo4j --to-path=/backups/neo4j/
```
