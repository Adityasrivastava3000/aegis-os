# Aegis OS Project Executive Summary

## Overview
Aegis OS is a unified cognitive operating system designed for real-time digital public safety, forensic investigation, and instant financial fraud intervention. It connects citizens, police officers, bank analysts, and central administrators to neutralize digital scams, deepfakes, and cyber financial crimes.

---

## Key Highlights

1. **Unified Multi-Portal Architecture**: Dedicated portals for Citizens (`:3000`), Investigators (`:3001`), Administrators (`:3002`), and Banks (`:3003`).
2. **Real-Time Protection**: Includes a one-tap Emergency SOS Shield button to lock down accounts instantly during active scams.
3. **Multi-Modal AI Pipelines**: Detects speech cloning (Mel-Spectrogram + EfficientNet-GRU) and document forgery (DBNet-v2 + LayoutLM-v3).
4. **Graph Intelligence**: Traces money trails across accounts and detects fraud rings in Neo4j using the Louvain algorithm.
5. **LangGraph Agent Consensus**: Coordinates specialist agents to evaluate risk and prevent false positive account locks.

---

## Tech Stack Quick Map
* **Languages**: Go 1.24, Python 3.11, TypeScript
* **Frameworks**: Next.js 15, FastAPI, Gin
* **Databases**: PostgreSQL (TimescaleDB), Neo4j, Qdrant, Redis
* **Messaging**: Apache Kafka
* **Security**: Keycloak IAM (OAuth2, JWT, RBAC), AES-256 encryption
