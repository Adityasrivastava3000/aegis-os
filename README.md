# Aegis OS: Cognitive Operating System for Digital Public Safety

[![Build Status](https://img.shields.io/badge/Build-Passing-brightgreen?style=flat-square)](https://github.com/aegis-os/platform)
[![License](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)](LICENSE)
[![Architecture](https://img.shields.io/badge/Architecture-Microservices-orange?style=flat-square)](SYSTEM_ARCHITECTURE.md)
[![Platform](https://img.shields.io/badge/Go-1.24%20|%20Python%203.11%20|%20Next.js%2015-black?style=flat-square)](DEVELOPER_GUIDE.md)

**Aegis OS** is a unified cognitive operating system designed for real-time digital public safety, forensic investigation, and financial fraud intervention. It connects citizens, police officers, bank analysts, and central administrators into a coordinated response framework to neutralize digital scams, deepfakes, and cyber financial crimes.

---

## 1. Problem Statement
Digital financial fraud occurs at rapid speeds:
* **Voice Cloning & Deepfakes**: Fraudsters impersonate family members or law enforcement officials using synthetic speech and deepfake video streams.
* **Rapid Mule Account Routing**: Stolen funds are routed across multiple layers of mule accounts within minutes, preventing traditional post-facto recovery.
* **Siloed Systems**: Citizens lack direct emergency lockdown mechanisms, police lack visual graph investigation tools, and banks receive block requests too late.

Aegis OS bridges these gaps by combining multi-modal AI analyzers, graph databases, and an autonomous multi-agent system into a single real-time platform.

---

## 2. System Architecture Overview

```mermaid
graph TD
    Client[Citizen / Police Client] -->|HTTPS / WSS| Gateway[Go API Gateway]
    Gateway -->|JWT Auth Validation| Keycloak[Keycloak IAM]
    Gateway -->|gRPC| CaseManager[Go Case Manager Service]
    Gateway -->|gRPC| EvidenceVault[Go Evidence Vault Service]
    Gateway -->|gRPC| GraphService[Go Graph Syncer Service]
    Gateway -->|gRPC| BankService[Go Bank Integration Service]
    
    CaseManager -->|Kafka Events| Kafka[Apache Kafka Queue]
    EvidenceVault -->|Kafka Events| Kafka
    GraphService -->|Syncs| Neo4j[(Neo4j Graph Database)]
    
    Kafka -->|Triggers analysis| AIService[Python FastAPI AI Inference Service]
    Kafka -->|Triggers agents| AgentOrch[Python FastAPI Agent Orchestrator]
    
    AgentOrch -->|Invokes specialists| LangGraph[LangGraph Engine]
    AIService -->|Vector embeddings| Qdrant[(Qdrant Vector DB)]
    CaseManager -->|Relational Logs| Postgres[(PostgreSQL / TimescaleDB)]
```

---

## 3. Technology Stack

* **Backend Services**: Go 1.24 (Gin, gRPC, Protobuf) & Python 3.11 (FastAPI, PyTorch, LangGraph)
* **Frontend Dashboards**: Next.js 15, React 19, TypeScript, TailwindCSS, Shadcn UI, Cytoscape.js, Recharts
* **Databases & Stores**: PostgreSQL (TimescaleDB), Neo4j (Graph), Qdrant (Vector DB), Redis (Session & Rate Limiting)
* **Event Broker**: Apache Kafka
* **Identity & Security**: Keycloak IAM (OAuth2, JWT, RBAC), AES-256 evidence encryption, WORM storage
* **Observability**: Prometheus, Grafana, OpenTelemetry, Jaeger Tracing

---

## 4. Key Features

1. **One-Tap Emergency SOS Shield**: Allows citizens to trigger immediate bank account lockdowns during active scams.
2. **Multi-Modal AI Threat Analysis**: Detects voice cloning (Mel-Spectrogram + EfficientNet-GRU) and forged warrants (DBNet-v2 + LayoutLM-v3).
3. **Graph Intelligence & Money Trails**: Traces multi-hop transaction paths and detects fraud rings in Neo4j using the Louvain algorithm.
4. **LangGraph Autonomous Consensus Engine**: Coordinates specialist agents (Commander, Supervisor, Evidence, Graph, Risk) to evaluate threats and prevent false positives.
5. **Multi-Portal Workspace**: Separate dedicated dashboards for Citizens, Investigators, Bank Officers, and System Administrators.

---

## 5. Repository Directory Structure

```
aegis-platform/
├── apps/                         # Next.js 15 Frontend Applications
│   ├── citizen-portal/           # Citizen reporting & emergency SOS portal
│   ├── investigator-dashboard/   # Police forensic graph investigation hub
│   ├── admin-dashboard/          # System telemetry & failure control console
│   └── bank-portal/              # Bank analyst holds registry interface
├── services/                     # Backend Microservices (Go & Python)
│   ├── gateway/                  # Go Ingress API Gateway (Gin, OAuth2, gRPC)
│   ├── case-manager/             # Go Case Manager Service
│   ├── evidence-service/         # Go Cryptographic Evidence Vault
│   ├── graph-service/            # Go Graph Syncer & Neo4j Service
│   ├── bank-service/             # Go Bank Integration Service
│   ├── notification-service/     # Go WebSockets Notification Hub
│   ├── ai-analysis/              # Python FastAPI AI Inference Service
│   └── agent-orchestrator/       # Python FastAPI LangGraph Multi-Agent Engine
├── packages/                     # Monorepo Design & Utility Libraries
├── database/                     # Migrations & Offline Demo Seeders
├── docs/                         # Detailed System Manuals & Specifications
└── docker-compose.yml            # System backing infrastructure configuration
```

---

## 6. Quick Start & Installation

### Prerequisites
* **Node.js**: v20 or later
* **Go**: v1.22 or later
* **Python**: v3.11 or later
* **Docker & Docker Compose**: v2.20 or later

### Step 1: Clone and Install Monorepo Dependencies
```bash
git clone https://github.com/aegis-os/platform.git
cd platform
npm install
```

### Step 2: Configure Environment Variables
```bash
cp .env.example .env
```

### Step 3: Launch Backing Infrastructure
```bash
docker compose up -d
```

### Step 4: Run Development Portals
```bash
# Citizen Portal (http://localhost:3000)
npm run dev:citizen

# Investigator Dashboard (http://localhost:3001)
npm run dev:police

# Admin Dashboard (http://localhost:3002)
npm run dev:admin

# Bank Portal (http://localhost:3003)
npm run dev:bank
```

---

## 7. User Interface Screenshots & Demos

| Citizen Portal Dashboard | Investigator Graph Hub |
| :---: | :---: |
| ![Citizen Portal Placeholder](docs/assets/citizen_portal.png) | ![Investigator Dashboard Placeholder](docs/assets/investigator_dashboard.png) |

| Admin Telemetry Console | Bank Holds Registry |
| :---: | :---: |
| ![Admin Dashboard Placeholder](docs/assets/admin_dashboard.png) | ![Bank Portal Placeholder](docs/assets/bank_portal.png) |

---

## 8. Documentation References
* [SYSTEM_ARCHITECTURE.md](SYSTEM_ARCHITECTURE.md) - Service Topology & Communication Protocols
* [INSTALLATION.md](INSTALLATION.md) - Detailed Setup Guide
* [DEPLOYMENT.md](DEPLOYMENT.md) - Docker & Production Configurations
* [API_REFERENCE.md](API_REFERENCE.md) - OpenAPI & WebSocket Documentation
* [DATABASE.md](DATABASE.md) - PostgreSQL, Neo4j, Qdrant, & Redis Specs
* [AI_ENGINE.md](AI_ENGINE.md) - Multi-Modal Neural Pipelines
* [GRAPH_ENGINE.md](GRAPH_ENGINE.md) - Cypher Queries & Network Tracing
* [DEVELOPER_GUIDE.md](DEVELOPER_GUIDE.md) - Monorepo Contribution Rules
* [DEMO_GUIDE.md](DEMO_GUIDE.md) - Step-by-Step Presentation Script

---

## 9. License
Distributed under the MIT License. See [LICENSE](LICENSE) for more information.
