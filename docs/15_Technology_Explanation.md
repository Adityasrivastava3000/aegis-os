# 15. Technology Explanation: Tech Stack & Rationale

This document details the software development kits (SDKs), databases, messaging frameworks, and deployment engines used in Aegis OS, including their advantages, disadvantages, and alternatives.

---

## 1. Programming Languages

### 1.1 Go (Golang)
*   **Role**: Backing services engine (Gateway, Case-Manager, Evidence, Graph, Bank, Notifications).
*   **Why Chosen**: Highly concurrent execution models (Goroutines), small memory footprints, and fast startup times.
*   **Advantages**: Compiled binaries run with minimal overhead compared to interpreted frameworks.
*   **Alternatives**: Java/Spring Boot (Heavy memory footprints and long startup times), Node.js/Express (Single-threaded execution loops).

### 1.2 Python
*   **Role**: Cognitive & AI Inference pipelines (AI-Analysis, Agent-Orchestrator).
*   **Why Chosen**: Python is the industry standard for machine learning, PyTorch, and LangGraph development.
*   **Advantages**: Rich ecosystem of pre-trained models, LayoutLM transformers, and spectrogram parsers.
*   **Alternatives**: C++ (Fast execution but slow iteration times), Julia (Limited ecosystem for web endpoints).

---

## 2. Frontends

### 2.1 Next.js 15
*   **Role**: Customer-facing web dashboards.
*   **Why Chosen**: Integrates server-side rendering (SSR), optimized build caching, and folder-based routing.
*   **Advantages**: High page load speeds and clean separation of client/server logic.
*   **Alternatives**: Standard React SPA (Slower initial page loads, complex client-side routing configs).

---

## 3. Databases & Messaging Queues

### 3.1 PostgreSQL / TimescaleDB
*   **Role**: Relational complaint records and audit metrics.
*   **Why Chosen**: PostgreSQL is extremely reliable and supports relational integrity constraints. TimescaleDB partitions time-series events (logs, metrics) for fast historical queries.
*   **Alternatives**: MongoDB (Does not enforce standard ACID transaction guarantees required for banking registers).

### 3.2 Neo4j (Graph Database)
*   **Role**: Multi-hop transaction network visualization and community tracing.
*   **Why Chosen**: Maps connected nodes directly to query paths without slow SQL JOIN statements.
*   **Alternatives**: Amazon Neptune, PostgreSQL recursive common table expressions (query times degrade exponentially past 3 hops).

### 3.3 Qdrant (Vector Database)
*   **Role**: Document embedding storage and semantic layout comparison.
*   **Why Chosen**: Extremely fast cosine similarity search with high-dimensional embedding support.
*   **Alternatives**: Pinecone (Requires cloud connectivity, not suitable for self-hosted secure environments), pgvector (Lacks native layout partitioning configurations).

### 3.4 Apache Kafka (Message Broker)
*   **Role**: High-throughput event queue.
*   **Why Chosen**: Guarantees message delivery order, handles high ingestion rates, and scales horizontally via consumer partitioning.
*   **Alternatives**: RabbitMQ (Does not persist historical logs, struggles with massive data backlogs).

---

## 4. Systems Orchestration

### 4.1 LangGraph
*   **Role**: Multi-agent consensus engine.
*   **Why Chosen**: Allows modeling agent workflows as cyclic graphs, which is ideal for self-correction and feedback loops.
*   **Alternatives**: LangChain Agents (Lacks cyclic graphing support, prone to endless loops).
