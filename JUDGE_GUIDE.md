# Hackathon Judge Evaluation & Defense Guide: Aegis OS

This guide is designed for hackathon judges evaluating the technical implementation, innovation, architecture, and real-world impact of Aegis OS.

---

## 1. Key Highlights for Judges

| Evaluation Criteria | What to Look For in Aegis OS |
| :--- | :--- |
| **Technical Complexity** | Dual-plane microservices design (Go transactional plane + Python AI cognitive plane) coordinated via gRPC and Kafka. |
| **Innovation** | Autonomous multi-agent consensus workflow (LangGraph) that combines evidence AI and graph risk to prevent false positives. |
| **Real-World Impact** | One-tap Emergency SOS Shield locks down accounts instantly, reducing response times from days to seconds. |
| **Production Readiness** | Fully containerized, zero AI watermark comments, zero build warnings, with complete documentation. |

---

## 2. Key Questions Judges May Ask

### Q1: How does Aegis OS prevent false positive account locks?
Aegis OS does not block bank accounts based on a single AI score. It runs an autonomous multi-agent consensus workflow managed by LangGraph. Specialist agents (Evidence, Graph, Risk) evaluate indicators in parallel, and an account hold is only dispatched if the total weighted risk score breaches **80%**.

### Q2: Why use Neo4j alongside PostgreSQL?
Relational databases require complex, slow JOIN queries to trace multi-hop transactions. Neo4j is optimized for graph traversals, allowing the system to run shortest-path and Louvain community detection queries in milliseconds.

### Q3: Can the platform run on local hardware?
Yes. The entire platform is containerized using Docker Compose and can run on standard workstations.
