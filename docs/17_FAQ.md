# 17. FAQ: 100 Technical Questions and Answers

This document lists 100 frequently asked technical questions about Aegis OS.

---

## 1. System Architecture FAQs

### Q1: What is Aegis OS?
Aegis OS is a unified cognitive operating system for digital public safety, incident intake, multi-modal AI threat classification, transaction graph tracing, and automated banking hold interventions.

### Q2: Why did you choose a microservices architecture?
To enable independent scaling of heavy GPU-based AI inference pipelines and fast, lightweight transactional Go gateways.

### Q3: What is the Go API Gateway's role?
It acts as the single ingress point, validating JWT credentials and routing requests to internal microservices via gRPC.

### Q4: Why use gRPC for internal service communications?
gRPC uses HTTP/2 multiplexing and Protocol Buffers to achieve lower latency and smaller payload sizes compared to REST.

### Q5: Why is Apache Kafka used in Aegis OS?
Kafka serves as a high-throughput event broker, ensuring ordered message delivery and enabling asynchronous event processing.

### Q6: Can RabbitMQ replace Kafka?
No. Kafka persists logs on disk, allowing consumers to replay event streams, which is crucial for auditing financial hold histories.

### Q7: What is the Go Case Manager service?
It manages database entries for citizen complaints and updates case statuses during the investigation.

### Q8: What database does Case Manager use?
It uses PostgreSQL with TimescaleDB extensions to store relational logs and time-series case updates.

### Q9: Why is Redis needed alongside PostgreSQL?
Redis caches session claims and rate-limit counts in memory, preventing database bottlenecks during traffic surges.

### Q10: How does the Go Evidence Service work?
It buffers file uploads in chunks, encrypts the assembled file using AES-256, hashes the result, and stores it in MinIO.

### Q11: What is a WORM storage policy?
"Write Once Read Many" prevents evidence from being modified or deleted once uploaded, ensuring a secure chain of custody.

### Q12: Why is the AI Inference Service written in Python?
Python offers native integration with PyTorch, LayoutLM Transformers, and Librosa audio analysis tools.

### Q13: What is the Go Graph Service?
It maps bank accounts, citizens, and phone numbers to Neo4j nodes to trace transaction paths.

### Q14: What is the Go Bank Service?
It coordinates holds and releases on suspect bank accounts by communicating with banking registries.

### Q15: How does the Go Notification Service push live alerts?
It upgrades connection requests to WebSockets (using the gorilla/websocket package) and broadcasts messages to active frontends.

### Q16: Why are frontends built in Next.js 15?
Next.js supports Server-Side Rendering (SSR) for fast initial loads, layout caching, and typescript configurations.

### Q17: What is Keycloak's role?
Keycloak manages authentication, multi-factor codes validation, and role-based access control (RBAC).

### Q18: What is OpenTelemetry (OTel)?
An open-source observability framework used to generate, collect, and export telemetry data (traces, metrics, logs) from microservices.

### Q19: Why is Jaeger used?
Jaeger collects and displays end-to-end transaction traces, helping developers identify performance bottlenecks across services.

### Q20: What is Prometheus?
A monitoring system that collects numeric metrics (e.g. API response latencies, memory utilization) from services at regular intervals.

### Q21: What is Grafana?
A visualization platform that renders metrics collected by Prometheus into dashboards.

### Q22: What are custom Gin middlewares?
Code blocks executed before router requests (e.g., verifying rate limits or parsing authorization headers).

### Q23: Why use a monorepo structure?
A monorepo simplifies dependency management and allows sharing code libraries (e.g., Axios clients, design themes) across portals.

### Q24: What is the purpose of `@shared/theme`?
It standardizes HSL colors and design tokens, ensuring visual consistency across all portals.

### Q25: How does the platform achieve high availability?
Services are stateless and run behind load balancers, while databases use active replication and failover configurations.

---

## 2. Artificial Intelligence & Agent FAQs

### Q26: Why is AI needed in Aegis OS?
To detect AI-generated threats (such as cloned voices or deepfake videos) and automatically extract data from documents.

### Q27: How does voice-cloning detection work?
Converts raw audio into a 2D Mel-spectrogram frequency array, which is analyzed by an EfficientNet-GRU model to spot synthetic patterns.

### Q28: What is a Mel-spectrogram?
A visual representation of sound frequencies mapped to the Mel scale, which closely aligns with how humans perceive pitch.

### Q29: How does deepfake video detection work?
MTCNN isolates face frames, which are passed to a ResNet-LSTM network to identify artificial lighting, mismatching blinks, and texture anomalies.

### Q30: How does Tesseract OCR parse document warrants?
It performs scene text segmentation and character template matching to convert images of text into computer-readable string data.

### Q31: What is LayoutLM?
A multimodal transformer model that analyzes both text content and visual document layouts (spatial positions of stamps, signatures, tables).

### Q32: How are document embeddings generated?
LayoutLM-v3 maps PDF layouts into 512-dimension vector arrays.

### Q33: Why is Qdrant used?
It is a vector database optimized for storing high-dimensional embeddings and running fast similarity searches.

### Q34: What is cosine similarity?
A mathematical formula that measures the angle between two vectors in a high-dimensional space to determine how similar they are.

### Q35: What is LangGraph?
A framework built on top of LangChain used to create stateful, multi-agent workflows with cyclic paths and self-correcting logic.

### Q36: Why use LangGraph instead of linear LLM chains?
It supports feedback loops, allowing agents to correct errors made by other agents before outputting a final decision.

### Q37: What is the Commander Agent?
The planning agent that analyzes complaint details to schedule specific checks.

### Q38: What is the Supervisor Agent?
A control agent that coordinates the execution of specialist agents and evaluates their findings.

### Q39: What is the Evidence Agent?
A specialist agent that invokes AI inference endpoints to audit uploaded files.

### Q40: What is the Graph Agent?
A specialist agent that queries Neo4j to check for connections to suspect fraud rings.

### Q41: What is the Risk Agent?
An agent that calculates a weighted risk score based on inputs from the Evidence and Graph agents.

### Q42: What is the Report Agent?
An agent that compiles findings from all specialist agents into a structured Markdown case report.

### Q43: What is the Notification Agent?
An agent that pushes final audit summaries to the Notification service for real-time dashboard updates.

### Q44: What is an agentic confidence score?
A value (0 to 100) representing the system's certainty that a case represents an active scam.

### Q45: How is the composite risk threshold calculated?
A weighted formula: `Risk = (EvidenceScore * 0.40) + (GraphRiskScore * 0.60)`.

### Q46: How does the system prevent LLM hallucination?
Agents are strictly restricted to using verified outputs from the database and AI inference pipelines.

### Q47: Can Aegis OS work with local models?
Yes, the AI service runs local PyTorch and LayoutLM models on CPU or CUDA without external APIs.

### Q48: What is CUDA?
NVIDIA's parallel computing platform that allows deep learning models to run much faster on GPUs.

### Q49: How does the system handle model updates?
Models run inside separate FastAPI containers, allowing teams to deploy updates without taking down other services.

### Q50: How does the system identify counterfeit currency?
Runs CNN classifiers trained on genuine banknote printing patterns to detect anomalies in uploaded images.

---

## 3. Graph Database & Neo4j FAQs

### Q51: Why is Neo4j used in Aegis OS?
To store and query high-velocity transaction networks and detect connected fraud rings.

### Q52: What is a node in Neo4j?
An entity representing a real-world object, such as a `Citizen`, a `BankAccount`, or a `Device`.

### Q53: What is a relationship in Neo4j?
A directed edge connecting two nodes (e.g. `(Citizen)-[:OWNS]->(BankAccount)`).

### Q54: What is Cypher?
Neo4j's graph query language, optimized for traversing paths and relations.

### Q55: How does the system identify fraud rings?
By querying for clusters of different bank accounts that share the same IP address or device identifier.

### Q56: What is a money trail?
The path funds take as they are transferred from a victim's account through multiple mule accounts.

### Q57: How does shortest-path calculation help?
It checks if a transaction is sending funds to an account linked to a known fraud ring within 5 hops.

### Q58: What is the Louvain community detection algorithm?
An algorithm that groups nodes into dense clusters (communities) based on their transaction history.

### Q59: Why run Louvain in real-time?
To automatically flag when a new account starts transacting with members of a known fraud network.

### Q60: How does risk propagation work in a graph?
When an account is flagged as a mule node, its risk score propagates to all accounts downstream.

### Q61: What is a B-Tree index in Neo4j?
An index that enables rapid lookup of specific property values (e.g. `BankAccount.account_number`).

### Q62: Why is the Graph Syncer needed?
It consumes transaction events from Kafka and writes them to Neo4j to keep the graph database up to date.

### Q63: Can Graph Service run queries on SQL databases?
No. SQL databases require complex, slow JOIN operations to trace multi-hop paths, which degrades performance.

### Q64: How does Neo4j handle concurrent writes?
It uses transaction locks to ensure data consistency during simultaneous writes.

### Q65: What is APOC in Neo4j?
"Awesome Procedures on Cypher" is a library of utility procedures used for graph imports, exports, and schema operations.

### Q66: How does the system prevent graph database bloat?
Old transaction edges are archived to PostgreSQL cold storage after 90 days.

### Q67: What is the Graph Data Science (GDS) library?
A Neo4j library containing optimized graph algorithms (e.g., Louvain, PageRank) used for data analysis.

### Q68: How do we secure the Neo4j endpoint?
By using encrypted Bolt protocol connections (bolt+s) and restricting access to internal microservices.

### Q69: What is node projection in GDS?
A temporary sub-graph loaded into memory to run fast algorithm checks.

### Q70: How does the system visualize graphs in the frontend?
Using Cytoscape.js, which renders nodes and edges as an interactive map.

---

## 4. Systems Operations, Security & Hackathon FAQs

### Q71: How does Keycloak validate JWT signatures?
It exposes a public JWKS (JSON Web Key Set) endpoint containing the public keys used to verify token signatures.

### Q72: What is a JWT token hijack risk?
If a token is stolen, an attacker can access the API. Aegis OS mitigates this by using short token lifetimes (15 minutes).

### Q73: How does rate limiting work?
It uses a token-bucket algorithm in Redis to block IP addresses that exceed request limits.

### Q74: Why run Next.js in a monorepo?
It allows sharing layout components, type definitions, and API clients across all four dashboards.

### Q75: How does the offline demo seeder work?
It populates Postgres, Neo4j, and Qdrant with realistic mock data to demonstrate the platform.

### Q76: What is `run_scenario.py`?
A script that simulates an active scam case, showcasing how the platform detects threats and freezes accounts.

### Q77: Why use Docker Compose for local environments?
It allows developers to spin up the entire system (including databases, queues, and gateways) with a single command.

### Q78: How are PostgreSQL databases backed up?
By running scheduled `pg_dump` jobs to create compressed archive files.

### Q79: What is TimescaleDB?
A PostgreSQL extension that optimizes databases for storing and querying time-series log data.

### Q80: How does the platform trace requests?
The Ingress Gateway injects a unique Correlation ID header into all outgoing requests.

### Q81: Why is OpenTelemetry trace logging useful?
It allows developers to trace requests across multiple microservices to find performance bottlenecks.

### Q82: What is the Redis Cache TTL strategy?
Session claims are cached for 15 minutes, while static values (e.g., bank codes) are cached for 24 hours.

### Q83: What happens if Kafka goes offline?
Services buffer events in local memory until Kafka reconnects, preventing data loss.

### Q84: How are Go services packaged?
They are compiled into lightweight scratch/alpine Docker containers to minimize download sizes.

### Q85: What is the purpose of Prettier?
It enforces consistent code formatting across all TypeScript and React files in the monorepo.

### Q86: What is ESLint?
A tool that analyzes code to find style issues and potential bugs before compile time.

### Q87: Why run next build with `--turbopack`?
Turbopack uses an incremental builder written in Rust to speed up Next.js compile times.

### Q88: How does the system handle database migrations?
Using Golang-Migrate scripts to apply schema changes in sequence.

### Q89: Why is the Bank Portal separate from the Investigator Portal?
To ensure bank analysts can only view hold registries, preventing unauthorized access to police case files.

### Q90: What is a mule account?
An account used by fraudsters to receive and route stolen money.

### Q91: What are active failure control selectors?
Controls in the Admin dashboard that allow testing how the system handles service outages.

### Q92: What is the purpose of the Prometheus metrics endpoint?
It exposes system metrics in a format that Prometheus can easily scrape.

### Q93: Why use HSL colors in Tailwind?
HSL makes it easy to adjust color values programmatically (e.g., for light/dark modes).

### Q94: How does the system secure files in the Evidence Vault?
By encrypting files using AES-256 before saving them to disk.

### Q95: Can the system run on AWS?
Yes, the services are containerized and can be deployed to AWS EKS (Elastic Kubernetes Service).

### Q96: What is a consumer group in Kafka?
A group of consumers that coordinate to process messages from a topic in parallel.

### Q97: What is correlation tracking?
Mapping logs from different services to the same request using a shared Correlation ID.

### Q98: How do we prevent SQL injection?
By using parameterized queries in the Gorm ORM.

### Q99: What is MinIO?
An open-source S3-compatible object storage server used to store evidence attachments locally.

### Q100: Why is Aegis OS important?
It provides a unified platform that connects citizens, banks, and police to stop digital fraud in real-time.
