# Changelog

All notable changes to the Aegis OS platform are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.0.0] - 2026-07-20

### Added
- Integrated Go API Gateway with token bucket rate limiters and Keycloak OAuth2 JWT validation.
- Implemented Go Case Manager service backed by PostgreSQL and TimescaleDB time-series logs.
- Added Go Evidence Vault service with chunked multipart uploads, AES-256 encryption, and SHA-256 hash calculations.
- Integrated Go Graph Syncer service and Neo4j graph database to run Louvain community clustering and shortest-path transaction searches.
- Added Go Bank Integration Service with NPCI gateway mocks and hold registries.
- Implemented Go Notification Hub supporting real-time WebSocket event broadcasts.
- Added Python FastAPI AI Inference Service with Mel-spectrogram voice cloning classifiers and DBNet-v2 OCR document validators.
- Implemented Python FastAPI Agent Orchestrator running LangGraph specialist consensus workflows (Commander, Supervisor, Evidence, Graph, Risk, Report, Notification).
- Built four dedicated Next.js 15 dashboards: Citizen Portal, Investigator Dashboard, Admin Console, and Bank Portal.
- Formatted monorepo codebase and compiled production builds with zero errors.
