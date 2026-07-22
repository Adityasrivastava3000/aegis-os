# 14. Folder Structure: Monorepo Index Map

This document indexes all directories, service folders, configurations, and shared assets inside the Aegis OS codebase.

---

## 1. Monorepo Root Directory

```
aegis-platform/
├── apps/                         # Portal frontends (Next.js 15)
│   ├── citizen-portal/           # Citizens dashboard
│   ├── investigator-dashboard/   # Forensic police interface
│   ├── admin-dashboard/          # System telemetry console
│   └── bank-portal/              # Bank analysts hold manager
├── services/                     # Backend microservices
│   ├── gateway/                  # Go Ingress Gateway API
│   ├── case-manager/             # Go Case Manager DB controller
│   ├── evidence-service/         # Go Cryptographic Evidence Vault
│   ├── graph-service/            # Go Graph Service (Neo4j interface)
│   ├── bank-service/             # Go Bank integration client
│   ├── notification-service/     # Go WebSockets hub
│   ├── ai-analysis/              # Python FastAPI AI Inference Service
│   └── agent-orchestrator/       # Python FastAPI LangGraph Orchestrator
├── packages/                     # Node/TS shared design workspace
│   ├── theme/                    # Color variables HSL tokens
│   ├── api/                      # Unified Axios API clients
│   └── ui/                       # Shared component package
├── database/                     # Migrations & database seeder scripts
│   ├── migrations/               # PostgreSQL setup files
│   └── demo/                     # Offline scenario generators
├── docs/                         # System manuals and specs
├── package.json                  # Root npm workspace manager
└── docker-compose.yml            # System backing infrastructure compose
```

---

## 2. Shared Packages (`/packages/`)
*   `packages/theme`:
    *   `index.ts`: Exports HSL color variables and Tailwind configurations to standardise visual presentation across all portals.
*   `packages/api`:
    *   `index.ts`: Custom Axios client wrappers containing request/response interceptor configs to append token headers and intercept validation failures.
*   `packages/ui`:
    *   Contains generic components used across all dashboards (e.g. notifications panels).

---

## 3. Database Scopes (`/database/`)
*   `database/migrations/`:
    *   Contains SQL migrations containing schema tables declarations and triggers parameters.
*   `database/demo/`:
    *   `seed_demo.py`: Generates the mock simulation datasets (1000 Citizens, 500 Cases, 250 Fraud Rings, and 5000 Transactions).
    *   `run_scenario.py`: Replays mock fraud scenarios to demonstrate platform hold interventions.
