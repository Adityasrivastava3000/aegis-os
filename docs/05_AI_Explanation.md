# 05. AI Explanation: Multi-Modal Pipelines & Reasoning

This document details the neural network pipelines, vector search strategies, and cognitive frameworks deployed in Aegis OS.

---

## 1. Why AI is Used
Digital financial fraud happens at speeds and volumes that human operators cannot manage. Aegis OS leverages AI to:
1.  **Detect AI-Generated Threats**: Speech cloning (voice cloning) and deepfake media can only be detected at scale by utilizing deep neural networks.
2.  **Automate Document Forensics**: Spotting forged stamps or mismatched text layouts across millions of uploaded files in real-time.
3.  **Execute Consensus Reasoning**: Coordinating specialized agents to determine risk scores without relying on fragile hardcoded rules.

---

## 2. Multi-Modal AI Pipelines

```mermaid
graph TD
    Upload[Evidence Attachment] -->|Audio| Spec[Mel-Spectrogram Converter]
    Upload -->|PDF/Image| OCR[DBNet-v2 Engine]
    
    Spec -->|Feature extraction| EfficientNet[EfficientNet-GRU Voice Classifier]
    EfficientNet -->|Probability score| Risk[Risk Accumulator]
    
    OCR -->|Text & Stamps location| FastText[FastText Embeddings & Similarity]
    FastText -->|Mismatches| Risk
```

### 2.1 OCR (Optical Character Recognition)
*   **Pipeline**: DBNet-v2 (Real-time Scene Text Detection) + Tesseract OCR.
*   **How it works**: Identifies bounding boxes around text and logo coordinates. Mismatches in court logos or official stamps are automatically flagged.
*   **Input**: PNG/JPEG/PDF.
*   **Output**: Extracted text string and stamp bounding box labels.

### 2.2 Voice Scam / Voice-Cloning Detection
*   **Pipeline**: Mel-Spectrogram Converter + EfficientNet-GRU-v1 Classifier.
*   **How it works**: Converts input raw audio waveforms into 2D frequency spectrogram arrays. The CNN (EfficientNet) extracts spectrogram textures, while the GRU layers check temporal frequency patterns for synthetic voice artifacts.
*   **Input**: WAV/MP3 files.
*   **Output**: Real/Synthetic classification probability.

### 2.3 Deepfake Video Detection
*   **Pipeline**: MTCNN Face Extractor + ResNet50-LSTM Classifier.
*   **How it works**: MTCNN isolates faces across frames, and the ResNet-LSTM networks flag inconsistencies in facial contours, lighting, and eye blinks.
*   **Input**: MP4/AVI videos.
*   **Output**: Forgery probability score.

### 2.4 Document Authenticity Verification
*   **Pipeline**: LayoutLM-v3 Layout Transformer.
*   **How it works**: Checks document layout templates (coordinates of addresses, dates, signatures) against official templates stored in Qdrant.
*   **Input**: Structured PDFs.
*   **Output**: Similarity percentage against target templates.

---

## 3. Vector Embeddings with Qdrant
To verify documents, Aegis OS translates court orders or warrants into high-dimensional vector embeddings using a pre-trained LayoutLM encoder.
*   **Vector Database**: Qdrant.
*   **Verification Strategy**: Calculates the cosine similarity between the uploaded document vector and known genuine document vectors. If layout similarity falls below 85% but the text claims to be from a verified court, the document is flagged for review.

---

## 4. LangGraph Agent Reasoning Core
To avoid high false-positive rates, Aegis OS does not block bank accounts based on a single AI pipeline score. Instead, it runs an autonomous consensus workflow managed by LangGraph:
*   **Consensus State Model**: Every specialist agent updates a unified state schema.
*   **Reasoning Process**:
    1.  The *Commander* creates a search plan.
    2.  *Evidence*, *Graph*, and *Risk* agents collect indicators.
    3.  A supervisor evaluates the aggregated metrics.
    4.  If the combined confidence score crosses **80%**, the platform triggers automated bank hold requests.
