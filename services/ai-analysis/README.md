# Aegis OS: AI Analysis Service

This Python microservice executes multi-modal AI model inference. It runs pre- and post-processing pipelines for speech clone analysis, deepfake verification, and OCR warrant scanning, and synchronizes results through Kafka event streams.

---

## 1. Core Architecture & Stack
* **Framework**: FastAPI (Python 3.12)
* **AI Engine**: PyTorch & HuggingFace Transformers (with fallback for CPU/CI runs)
* **Caching**: Redis
* **Data Flow**: Kafka (subscribes to `scam.evidence.status` topic, processes uploads, publishes outputs to `scam.ai.status` topic)

---

## 2. API Endpoints Reference
Default local port: `8084` (metrics exposed on `/metrics` path):
* `POST /api/v1/ai/ocr`: Analyzes warrant documents, returning text blocks.
* `POST /api/v1/ai/deepfake`: Classifies spatial/temporal video frames anomalies.
* `POST /api/v1/ai/embedding`: Converts text to semantic vectors (sentence-transformers).

---

## 3. Running Locally

### Step 1: Install Python dependencies
```bash
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### Step 2: Launch development server
```bash
uvicorn app.main:app --host 0.0.0.0 --port 8084 --reload
```
