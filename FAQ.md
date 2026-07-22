# Frequently Asked Questions (FAQ): Aegis OS

---

## 1. What is Aegis OS?
Aegis OS is a cognitive operating system for digital public safety, incident intake, multi-modal AI threat classification, transaction graph tracing, and automated banking hold interventions.

## 2. Why is a microservices architecture used?
To separate heavy GPU-based AI inference workloads from fast, lightweight transactional Go gateways, allowing services to scale independently.

## 3. How does the Emergency SOS button work?
Tapping the SOS button dispatches an emergency account lock request to partner banks, protecting citizen funds during active scams.

## 4. How does the system detect voice cloning?
It converts raw audio into 2D Mel-spectrograms and uses an EfficientNet-GRU model to identify synthetic speech artifacts.

## 5. How does the system verify documents?
It uses DBNet-v2 to locate text and seals, and LayoutLM-v3 to compare document layouts against verified templates in Qdrant.

## 6. Why use Neo4j for transaction tracing?
Neo4j is optimized for graph traversals, allowing the system to run multi-hop queries in milliseconds without slow SQL JOIN operations.

## 7. How does the system prevent false positive account locks?
It runs a LangGraph multi-agent consensus workflow where specialist agents evaluate risk in parallel, requiring an 80% confidence score before triggering account locks.

## 8. What storage is used for evidence files?
Files are encrypted with AES-256 and stored in MinIO using a Write Once Read Many (WORM) policy to preserve evidence integrity.

## 9. Is the repository production-ready?
Yes. All 4 frontend applications build with zero errors, and backend configurations are fully containerized.
