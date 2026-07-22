# Developer Guide & Monorepo Contribution Manual: Aegis OS

This document details guidelines, workspace structures, and workflow requirements for contributing to Aegis OS.

---

## 1. Monorepo Organization

```
aegis-platform/
├── apps/                         # Next.js 15 Applications
├── services/                     # Go & Python Microservices
├── packages/                     # Node/TS Shared Design System & Utils
├── database/                     # Migrations & Seeders
└── docs/                         # Documentation Manuals
```

---

## 2. Standards & Code Styles

* **Go Code Formatting**: All Go code must strictly conform to standard `gofmt` formatting rules.
* **TypeScript & React**: All `.ts` and `.tsx` files must adhere to ESLint and Prettier formatting specifications:
  ```bash
  npx prettier --write "apps/*/app/**/*.tsx" "apps/*/app/**/*.ts" "packages/**/*.ts"
  ```
* **Python Services**: Python code in `services/ai-analysis` and `services/agent-orchestrator` must pass `black` and `isort` linting.

---

## 3. Local Monorepo Build Checks

Before submitting pull requests, run builds across all frontend applications:

```bash
# Build Citizen Portal
npm run build:citizen

# Build Police Dashboard
npm run build:police

# Build Admin Dashboard
npm run build:admin

# Build Bank Portal
npm run build:bank
```

---

## 4. Git Commit Guidelines

Commit messages should follow the conventional commits specification:
* `feat: add live websocket listener to bank holds table`
* `fix: correct token bucket expiration calculation in gateway`
* `docs: update system architecture diagram in README`
