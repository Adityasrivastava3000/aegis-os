# 16. Demo Guide: Step-by-Step Hackathon Script

This document provides a guide for presenting Aegis OS to judges, showcasing the real-time protection, AI analysis, graph tracing, and automated intervention systems.

---

## 1. Quick Setup & Port Review
Before presenting, ensure all port addresses are running:
*   **Citizen Portal**: `http://localhost:3000`
*   **Investigator Dashboard**: `http://localhost:3001`
*   **Admin Dashboard**: `http://localhost:3002`
*   **Bank Portal**: `http://localhost:3003`

---

## 2. Presentation Flow

### Step 1: The Citizen's Perspective (Emergency Response)
*   **Action**:
    1.  Open the Citizen Portal at `http://localhost:3000`.
    2.  Click the **Emergency SOS - Trigger Cognitive Shield** button.
    3.  A message will appear: `Cognitive Shield Activated: Bank Hold Requests Dispatched.`
*   **What happens internally**:
    *   The portal sends a request to the API Gateway.
    *   The Case Manager triggers a gRPC call to the Bank Service, which sets the citizen's bank account status to `LOCKED` in the PostgreSQL database.
*   **What judges should notice**:
    *   Tapping the emergency button immediately locks down accounts, showing how quickly citizens can prevent funds from being stolen.

### Step 2: The Verification Suite (AI Multi-Modal Scanning)
*   **Action**:
    1.  Go to the **Verification Suite** page.
    2.  Upload a file (e.g. `scam_voice_record.wav` or a PDF warrant) to the drag-and-drop zone.
    3.  Click **Submit for Audit**.
    4.  The system will display: `Voice Clone Detected (98.5% confidence) - Flagged.`
*   **What happens internally**:
    *   The file is split into chunks, encrypted, and uploaded.
    *   The AI Inference service runs the Mel-spectrogram voice classifier and publishes the results to the Kafka queue.
*   **What judges should notice**:
    *   The platform can analyze multiple file formats (audio spectrograms and document OCR layouts) to flag threats.

### Step 3: The Investigator's Perspective (Graph Tracing)
*   **Action**:
    1.  Open the Investigator Dashboard at `http://localhost:3001`.
    2.  Click on the newly generated case.
    3.  Select the **Graph Canvas** tab to view the Cytoscape graph network.
    4.  Notice how the suspect account is linked to downstream mule nodes.
*   **What happens internally**:
    *   The client queries the Graph Service via gRPC.
    *   Neo4j runs a shortest-path query to verify links to known fraud rings.
*   **What judges should notice**:
    *   The interactive graph visualizes the flow of funds, helping investigators trace stolen money across multiple accounts.

### Step 4: The Bank & Admin Verification (System Recovery)
*   **Action**:
    1.  Open the Admin Dashboard at `http://localhost:3002`.
    2.  Point out the **Active Failure Control Page** where administrators can simulate and recover from service failures.
    3.  Open the Bank Portal at `http://localhost:3003` and show the active hold request registry.
*   **What happens internally**:
    *   System health telemetry is collected by Prometheus and displayed using Recharts.
*   **What judges should focus on**:
    *   This shows the platform is resilient, scalable, and ready for enterprise deployment.
    
