# Microservices Directory

This directory hosts backend microservices built with **Go** and **Python**:
* `services/gateway/`: Go API Gateway handling routing and rate-limiting.
* `services/case-manager/`: Go case directory and database coordinator.
* `services/graph-syncer/`: Go Kafka consumer indexing Neo4j nodes.
* `services/notification-hub/`: Go WebSocket server pushing warning alerts.
* `services/ai-analyzer/`: Python FastAPI service routing Triton model evaluations.
