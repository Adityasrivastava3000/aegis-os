# User Guide & Portal Operating Manual: Aegis OS

This guide outlines workflows and operating instructions across the four client dashboards in Aegis OS.

---

## 1. Citizen Reporting Portal (`http://localhost:3000`)

* **Emergency SOS Shield Button**:
  * Tapping the red **Emergency SOS** button immediately dispatches a high-priority account freeze request for linked bank accounts to prevent unauthorized withdrawals during an active scam.
* **Verification Scanner**:
  * Drag and drop suspicious audio recordings or PDF warrants into the upload dropzone to run voice-cloning and document OCR authenticity scans.
* **Geographic Warning Ticker**:
  * View active telecom fraud phone numbers reported near your location.

---

## 2. Investigator Forensic Command Hub (`http://localhost:3001`)

* **Active Case Directory**:
  * Browse complaints logged by citizens, ordered by urgency and AI confidence scores.
* **Cytoscape Graph Canvas**:
  * Interactively inspect nodes and edges representing transaction paths between bank accounts, devices, and suspect entities.
* **Consensus Investigation Panel**:
  * Review the findings compiled by LangGraph agents (voice cloning scores, OCR layout checks, and Neo4j hop distances).
* **Manual Bank Hold Request**:
  * Dispatch targeted hold requests to partner banking systems if autonomous holds are disabled.

---

## 3. Bank Analyst Holds Portal (`http://localhost:3003`)

* **Active Holds Queue**:
  * Review incoming emergency hold requests dispatched by Aegis OS or police officers.
* **Approve / Release Controls**:
  * Confirm active balance locks or release temporary holds if an investigation clears an account.

---

## 4. System Telemetry Admin Console (`http://localhost:3002`)

* **Service Latency & Health Grid**:
  * Monitor request throughput, memory footprints, and error rates across all Go and Python microservices.
* **Active Failure Controls**:
  * Simulate microservice outages to test system failover strategies.
