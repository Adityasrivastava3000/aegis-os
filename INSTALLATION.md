# Installation & Environment Setup Guide: Aegis OS

This document provides step-by-step instructions for installing, configuring, and running the Aegis OS platform locally or in a development environment.

---

## 1. System Requirements

### Hardware Requirements
* **CPU**: 4 cores minimum (8 cores recommended)
* **Memory**: 8 GB RAM minimum (16 GB recommended)
* **Storage**: 20 GB free disk space
* **GPU** (Optional): NVIDIA GPU with CUDA support for accelerated AI inference

### Software Requirements
* **Node.js**: v20.x or later
* **Go**: v1.22 or later
* **Python**: v3.11 or later
* **Docker & Docker Compose**: v2.20 or later
* **Git**: v2.40 or later

---

## 2. Step-by-Step Setup

### Step 1: Clone the Repository
```bash
git clone https://github.com/aegis-os/platform.git
cd platform
```

### Step 2: Install Node Workspace Dependencies
```bash
npm install
```

### Step 3: Configure Environment Variables
Copy `.env.example` to create your local `.env` configuration:
```bash
cp .env.example .env
```

### Step 4: Launch Infrastructure Containers
Spin up PostgreSQL, Redis, Neo4j, Qdrant, Kafka, and Keycloak:
```bash
docker compose up -d
```

Verify all containers are healthy:
```bash
docker compose ps
```

---

## 3. Seed Demo Data (Optional)

To populate the databases with realistic mock accounts, complaints, and transaction graphs for testing:
```bash
python3 database/demo/seed_demo.py
```

---

## 4. Launch Development Portals

Start the frontend development servers in separate terminals or run workspace targets:

```bash
# Citizen Reporting Portal -> http://localhost:3000
npm run dev:citizen

# Investigator Forensic Dashboard -> http://localhost:3001
npm run dev:police

# System Telemetry Admin Console -> http://localhost:3002
npm run dev:admin

# Bank Holds Registry Portal -> http://localhost:3003
npm run dev:bank
```
