# 11. User Guide: Portal Workflows

This document explains the Aegis OS dashboards, screens, and workflows from the perspective of Citizens, Police Investigators, Bank Officers, and Administrators.

---

## 1. Citizen Portal Guide

The Citizen Portal provides tools for reporting incidents and checking document authenticity.

### 1.1 Home / Emergency SOS Screen
*   **Emergency SOS Button**:
    *   *What it does*: Tapping this button triggers an immediate emergency shutdown.
    *   *System Action*: Triggers the "Cognitive Shield" process which requests temporary locks on the citizen's linked bank accounts.
*   **Active Geographic Warnings Ticker**:
    *   Shows a list of numbers currently active in telecom fraud campaigns near you.

### 1.2 Verification Scanner
*   **Voice/Audio Scanner**: File dropzone to check suspect call recording files for signs of voice cloning.
*   **Document Verification Dropzone**:
    *   *Usage*: Drag and drop PDFs of warrant notifications.
    *   *System Action*: Runs the OCR and LayoutLM checks and displays an authenticity rating.

---

## 2. Investigator Command Hub Guide

The Investigator Portal is a command console for police officers managing active cases.

```
+------------------------------------------------------------+
| [AEGIS POLICE COMMAND]                      (Badge-1902)   |
+------------------------------------------------------------+
| (Active Case List)  | (Cytoscape Transaction Graph)        |
| - Case #4481        |                                      |
| - Case #1209        |   [Node A] ──(₹1,42,000)──► [Node B] |
| - Case #9081        |                                      |
|                     +--------------------------------------+
|                     | (Investigation Consensus Log)        |
|                     | - Commander Plan Approved           |
|                     | - Risk Level: CRITICAL (85.2%)       |
|                     | - Action: Holds Dispatched to SBI    |
+------------------------------------------------------------+
```

### 2.1 Workspace Views
1.  **Left Sidebar (Active Case Directory)**: Select case UUIDs to load investigation workspaces.
2.  **Center Workspace (Cytoscape Transaction Graph Canvas)**: Shows suspect accounts as nodes and transfers as directional edges. Clicking a node opens a details card showing its owner and risk rating.
3.  **Risk Analysis Drawer**: Lists confidence outputs from the deepfake and OCR AI analysis pipelines.
4.  **Send Hold Request Button**: Manually requests SBI/HDFC freezes if the autonomous hold workflow is disabled.

---

## 3. Bank Portal Guide

The Bank Portal allows bank analysts to approve or decline transaction hold requests.

### 3.1 Hold Registries Screen
*   **Active Requests Queue**:
    *   Displays incoming freeze requests from Aegis OS.
*   **Approve / Process Hold Action**:
    *   *What it does*: Confirms the holds and locks the target balance.
*   **Decline hold Action**:
    *   *What it does*: Rejects the hold request and releases the temporary lock.

---

## 4. Admin telemetry Dashboard Guide

The Admin Portal is a monitoring console for system administrators.

### 4.1 System Monitor Page
*   **Microservices Latency Metrics**: Visualizes real-time request times for all services.
*   **Active Failing Node Injector**:
    *   *Usage*: Allows administrators to simulate service failures (e.g. gateway crash) to test fallback routes.
*   **User Roles Manager (Keycloak Client)**: Modifies role assignments for police and bank staff.
