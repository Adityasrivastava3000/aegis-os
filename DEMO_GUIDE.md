# Demo Walkthrough Guide: Aegis OS

This guide provides a step-by-step presentation script for demonstrating Aegis OS during hackathon presentations or live walkthroughs.

---

## 1. Quick Setup Review
Ensure development servers are running:
* **Citizen Portal**: `http://localhost:3000`
* **Investigator Dashboard**: `http://localhost:3001`
* **Admin Console**: `http://localhost:3002`
* **Bank Portal**: `http://localhost:3003`

---

## 2. Step-by-Step Presentation Script

### Step 1: Citizen Emergency Shield
1. Open the Citizen Portal at `http://localhost:3000`.
2. Click the **Emergency SOS - Trigger Cognitive Shield** button.
3. Show the message confirming that bank hold requests have been dispatched to lock linked accounts.

### Step 2: AI Multi-Modal Verification
1. Navigate to the **Verification Scanner** page on the Citizen Portal.
2. Upload a sample audio file or warrant PDF to the dropzone.
3. Click **Submit for Audit**. Show the resulting voice-cloning probability score and document layout analysis.

### Step 3: Investigator Graph Visualization
1. Open the Investigator Dashboard at `http://localhost:3001`.
2. Select the active case dossier.
3. Open the **Cytoscape Graph Canvas** tab to show the multi-hop transaction network linking suspect accounts to known fraud rings.

### Step 4: Bank Hold Processing & System Telemetry
1. Open the Bank Portal at `http://localhost:3003` to show the hold request registry.
2. Open the Admin Console at `http://localhost:3002` to show real-time microservice latencies and system telemetry charts.
