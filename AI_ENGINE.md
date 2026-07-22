# AI Engine & Multi-Modal Neural Pipelines: Aegis OS

This document details the neural network architectures, vector search strategies, and multi-agent reasoning workflows implemented in Aegis OS.

---

## 1. Multi-Modal Neural Pipelines

```mermaid
graph TD
    Upload[Evidence Attachment] -->|Audio| Spec[Mel-Spectrogram Converter]
    Upload -->|PDF / Image| OCR[DBNet-v2 Scene Text Detector]

    Spec -->|Feature extraction| EfficientNet[EfficientNet-GRU Voice Classifier]
    EfficientNet -->|Probability score| RiskAccumulator[Risk Metric Accumulator]

    OCR -->|Text & Bounding boxes| LayoutLM[LayoutLM-v3 Layout Transformer]
    LayoutLM -->|Vector Embedding| Qdrant[(Qdrant Vector DB)]
    Qdrant -->|Cosine Similarity| RiskAccumulator
```

### 1.1 Voice Scam / Speech-Cloning Detection
* **Pipeline**: Mel-Spectrogram Converter + EfficientNet-GRU-v1 Classifier.
* **How It Works**: Converts raw WAV/MP3 audio streams into 2D frequency spectrogram arrays. An EfficientNet CNN extracts visual frequency textures, while GRU layers evaluate temporal frequency patterns over time to detect synthetic speech artifacts.
* **Output**: Synthetic voice probability score (`0.0` to `1.0`).

### 1.2 Warrant & Document Forgery OCR
* **Pipeline**: DBNet-v2 (Differentiable Binarization Text Detector) + LayoutLM-v3 Layout Transformer.
* **How It Works**: Locates text bounding boxes and seal coordinates in uploaded warrant PDFs. LayoutLM extracts 512-dimension spatial vectors and compares them against genuine templates in Qdrant using cosine similarity.
* **Output**: Layout authenticity score and seal mismatch indicators.

---

## 2. Autonomous Multi-Agent Systems (LangGraph)

Aegis OS avoids triggering false-positive bank holds by running an autonomous multi-agent consensus workflow coordinated through LangGraph.

### Agent Specialist Roles
1. **Commander Agent**: Formulates search plans and determines necessary checks.
2. **Supervisor Agent**: Delegates tasks to specialist agents and verifies progress.
3. **Evidence Agent**: Invokes PyTorch and LayoutLM endpoints to score evidence attachments.
4. **Graph Agent**: Queries Neo4j to measure connection hops to known fraud rings.
5. **Risk Agent**: Computes a weighted risk score: `Risk = (EvidenceScore * 0.40) + (GraphRiskScore * 0.60)`.
6. **Report Agent**: Compiles agent findings into a structured prosecution summary.
7. **Notification Agent**: Pushes alerts to active user dashboards via WebSockets.
