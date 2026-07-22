# Aegis OS: UI/UX Design Specification & System Design
## Visual Style, Design Tokens, Component Libraries, and Screen Layout Layouts
*Prepared by Aegis OS UI/UX Architecture & Product Design Team*

---

## SECTION 1: Design Philosophy & Visual Language

Aegis OS implements a dark-mode visual system designed to convey trust, technical precision, and operational safety. Drawing inspiration from premium command center interfaces (such as Palantir Gotham, Google Chronicle, and Stripe Dashboard), the system utilizes clean lines, glassmorphic surfaces, dynamic color highlights, and structured layouts to minimize cognitive load on operators and citizens under stress.

```
                    ┌───────────────────────────────┐
                    │      Visual Foundations       │
                    └───────────────┬───────────────┘
                                    │
         ┌──────────────────────────┼──────────────────────────┐
         ▼                          ▼                          ▼
 ┌───────────────┐          ┌───────────────┐          ┌───────────────┐
 │ Color Tokens  │          │  Typography   │          │ Spacing & Grid│
 │ HSL Palettes  │          │  Geist Mono   │          │ 8px Baseline  │
 └───────────────┘          └───────────────┘          └───────────────┘
```

### 1.1 Design Tokens (JSON Schema)
```json
{
  "colors": {
    "background": "hsl(224, 71%, 4%)",
    "surface": {
      "base": "rgba(10, 15, 30, 0.70)",
      "border": "rgba(255, 255, 255, 0.08)",
      "highlight": "rgba(255, 255, 255, 0.12)"
    },
    "brand": {
      "primary": "hsl(210, 100%, 50%)",
      "accent": "hsl(180, 100%, 45%)"
    },
    "state": {
      "danger": "hsl(0, 100%, 50%)",
      "warning": "hsl(35, 100%, 50%)",
      "success": "hsl(142, 70%, 45%)",
      "info": "hsl(215, 100%, 50%)"
    }
  },
  "typography": {
    "font_family_sans": "'Geist Sans', -apple-system, sans-serif",
    "font_family_mono": "'Geist Mono', monospace",
    "font_sizes": {
      "xs": "0.75rem (12px)",
      "sm": "0.875rem (14px)",
      "base": "1rem (16px)",
      "lg": "1.125rem (18px)",
      "xl": "1.25rem (20px)",
      "2xl": "1.5rem (24px)",
      "3xl": "1.875rem (30px)"
    }
  },
  "effects": {
    "blur_glass": "blur(12px)",
    "border_radius": {
      "sm": "4px",
      "md": "8px",
      "lg": "12px",
      "full": "9999px"
    },
    "shadow_elevation_low": "0 2px 8px rgba(0, 0, 0, 0.50)",
    "shadow_elevation_high": "0 12px 32px rgba(0, 0, 0, 0.85)"
  }
}
```

### 1.2 Spacing & Grid System
*   **Spacing scale**: 8px baseline (`8px`, `16px`, `24px`, `32px`, `48px`, `64px`).
*   **Layout grid**: 12-column responsive grid with a 24px gutter and 24px margins.
*   **Breakpoints**:
    *   Mobile (`sm`): `< 640px`
    *   Tablet (`md`): `640px - 1024px`
    *   Desktop (`lg`): `1024px - 1440px`
    *   Ultra-wide Command Center Console (`xl`): `> 1440px`

### 1.3 Accessibility & WCAG Compliance
*   **Contrast Ratings**: All text configurations maintain a minimum contrast rating of `4.5:1` (WCAG 2.1 AA compliant). Key warnings and numbers maintain a `7:1` contrast ratio.
*   **Screen Reader Tags**: Interactive items are built with explicit WAI-ARIA tags (e.g. `aria-expanded`, `aria-live="polite"`, `role="status"`).
*   **Color Blindness Fallbacks**: Indicators do not rely solely on color updates. Warning states include structural symbol variations (e.g. adding `[!]` prefix tags).

---

## SECTION 2: Design System Components

Unified UI library elements configured with transitions, hover statuses, and accessibility parameters.

### 2.1 Buttons
*   *Variants*: Primary, Secondary, Outline, Danger (SOS).
*   *Interactive States*: Default, Hover (brightness scale + 10%), Active (scale transform 98%), Disabled (opacity 40%, cursor-not-allowed).
*   *Focus Ring*: `outline: 2px solid hsl(210, 100%, 50%); outline-offset: 2px;`

### 2.2 Skeletons & Skeletons Loaders
*   *Implementation*: Glassmorphic cards with animated background pulse gradients (`pulse 1.5s infinite`).
*   *Purpose*: Renders structural layouts during asynchronous GNN graph exploration or voice scan analysis runs.

### 2.3 Interactive D3 Graphs & Map Layers
*   *Nodes*: Multi-colored node rings containing custom SVG icons (Account = Bank logo, Device = Phone shape).
*   *Active Paths*: Transfer edges animate as flowing color streams representing payment directions and sizes.

---

## SECTION 3: Screen Hierarchies & Navigation Maps (Mermaid Models)

The following diagrams map navigation layers and component hierarchies.

### 3.1 Global Screen Hierarchies
```mermaid
graph TD
    A[Aegis OS Login Gateway] --> B[Citizen Portal Home]
    A --> C[Police Command Console]
    A --> D[Bank hold Workspace]
    A --> E[National AI Dashboard]
    
    B --> B1[Emergency SOS Alert]
    B --> B2[Intake Form Report]
    B --> B3[Verification Scanner]
    
    C --> C1[Active Case Directory]
    C --> C2[Interactive D3 Graph View]
    C --> C3[AI Chat Helper]
```

### 3.2 Investigator Workspace Component Tree
```mermaid
graph TD
    A[Investigator Viewport Container] --> B[Header Stats Ticker]
    A --> C[Main Workspace Grid]
    
    C --> C1[Left Rail: Active Case List]
    C --> C2[Center Rail: D3 Graph Canvas]
    C --> C3[Right Rail: Interactive AI Assistant]
    
    C2 --> C2a[Cytoscape Node Detail Panel]
    C3 --> C3a[Llama-3 streaming Workspace]
```

---

## SECTION 4: Citizen Portal Wireframe & Screen Design

The Citizen Portal uses a mobile-first responsive design focused on accessibility and ease of use under stress.

### 4.1 Wireframe: Landing & SOS Dashboard View
```
+-----------------------------------------------------------+
| [AEGIS OS]                                       (Profile)|
+-----------------------------------------------------------+
|                                                           |
|  [!] ACTIVE SCAM WARNINGS IN YOUR GEOGRAPHY              |
|  - +91 9845X: Posing as Police. Do not transfer funds.    |
|                                                           |
|  +-----------------------------------------------------+  |
|  |                     [ SOS ]                         |  |
|  |             TRIGGER COGNITIVE SHIELD                |  |
|  |       (Locks bank accounts, blocks VoIP numbers)    |  |
|  +-----------------------------------------------------+  |
|                                                           |
|  [ VERIFICATION SUITE ]                                   |
|  +-------------------+ +-------------------+ +----------+ |
|  |  Voice Scanner    | | Fake Document     | | Currency | |
|  |  (Live Call Scan) | | (Verify warrants) | | Scanner  | |
|  +-------------------+ +-------------------+ +----------+ |
|                                                           |
|  [ MY PENDING REPORTS ]                                   |
|  - REPORT-4481 (Status: INVESTIGATING)                    |
|                                                           |
+-----------------------------------------------------------+
```

### 4.2 Screen Design & User Flows

#### Landing & Emergency SOS Interface
*   *Purpose*: Instant access to reporting tools and a high-visibility SOS trigger to freeze assets during an active scam.
*   *Visuals*: Deep blue background, dark glassmorphic cards, and a red pulse gradient around the emergency SOS button.
*   *Interaction*: Clicking the SOS button triggers a confirmation dialog: "Are you being pressured to transfer funds? Aegis OS can apply temporary locks to protect your balances."

#### Scanner Interface (Voice, Document, Currency)
*   *Purpose*: Multi-modal scanner interface utilizing camera and microphone APIs.
*   *Visuals*: Camera viewfinder with target alignment frames, overlaid with visual telemetry (metadata hashes, liveness probability).
*   *Feedback*: Displays progress indicators (e.g. "Analyzing warrant structure...") followed by a clear safety verification status.

---

## SECTION 5: Police Dashboard Wireframe & Screen Design

The Investigator Dashboard integrates case workflows, graph exploration, and AI assistance into a unified workspace.

### 5.1 Wireframe: Forensic Workspace Layout
```
+-----------------------------------------------------------------------------------------+
| [AEGIS POLICE] | ACTIVE: 412 | PENDING ACCS: 48 | HOLDS: $1.2M         (Clearence: LVL-3) |
+------------------+--------------------------------------+-------------------------------+
| ACTIVE CASES     | ENTITY RELATION GRAPH                | COGNITIVE AI ASSISTANT        |
|                  | [Geo: NCR-Delhi]                     |                               |
| [Search Cases]   |                                      | Prompt: Find common accounts  |
|                  |      (Citizen-A)                     | linked to phone +91 984501... |
| > CASE-99A       |          |                           |                               |
|   Digital Arrest |      [:CALLED]                       | [AI RESPONDING]               |
|   Score: 0.94    |          ▼                           | Phone +91 984501 is linked to |
|                  |     (Suspect-04B)                | two accounts:                 |
| - CASE-412       |          |                           | 1. Account-881A (SBI)         |
|   Deepfake ID    |     [:TRANSFERRED]               | 2. Account-092B (HDFC)        |
|   Score: 0.88    |          ▼                           |                               |
|                  |     (Mule-99A)                   | Both accounts show rapid smurf|
| - CASE-882       |       /     \                    | transfer patterns.            |
|   VoIP Phish     |   [:SMURF]  [:SMURF]                 |                               |
|   Score: 0.72    |     /         \                  | +---------------------------+ |
|                  | (Mule-01)     (Mule-02)              | | [REQUEST BANK FREEZE]     | |
|                  |                                      | +---------------------------+ |
+------------------+--------------------------------------+-------------------------------+
```

### 5.2 Screen Design & Technical Specifications

#### Overview & Case Triage Portal
*   *Purpose*: List and prioritize active cases based on dynamic threat scores.
*   *Components*: Table widget with column filters for status and category, sorted by default by threat score.
*   *States*: Highlights high-impact cases ($S_{threat} \ge 0.85$) with red border glows and warning indicators.

#### Interactive D3 Graph Workspace
*   *Purpose*: Cytoscape canvas representing target entity networks.
*   *Components*: Pan and zoom controls, force-directed layouts, node expansion rings, and transaction path visualizations.
*   *States*: Selected nodes display detail drawers containing profile attributes and transaction metrics.

---

## SECTION 6: National Command Center Dashboard Design

The Command Center provides a high-level overview of national threat metrics, spatiotemporal heatmaps, and system health status.

### 6.1 Wireframe: Command Center Console Layout
```
+-----------------------------------------------------------------------------------------+
| [NATIONAL COMMAND NODE]  |  RECOVERED: $14.2M  |  ACTIVE AGENTS: 342  |  DECISIONS: 1.2k/m  |
+------------------------------------+------------------------------------+---------------|
| SPATIOTEMPORAL INDIA THREAT MAP   | TOP ACTIVE SCAM RINGS (GNN CLUSTER)| ACTIVE AGENTS |
|                                    |                                    |               |
|            /\                      | > RING-40A (Mule Loop Group)       | - Commander   |
|           /  \                     |   Similarity: 94.2%  | Hops: 4     |   [STABLE]    |
|          /    \                    |   Target Bank: SBI | Delhi-NCR     |               |
|         /  *   \  * Delhi (0.94)   |                                    | - Supervisor  |
|         |       |                  | - RING-12B (VoIP Phish Group)      |   [STABLE]    |
|         | *     | * Jamtara (0.92) |   Similarity: 88.5%  | Hops: 2     |               |
|          \     /                   |   Target Bank: HDFC | Mewat        | - Voice Scam  |
|           \___/                    |                                    |   [82% LOAD]  |
|                                    | DANGEROUS DISTRICTS INDEX          |               |
| LIVE INTEL EVENTS                  | 1. Jamtara (Delhi-NCR)  - Score 0.94| - Deepfake    |
| [02:27:35] Alert on HDFC account.  | 2. Mewat District       - Score 0.88|   [12% LOAD]  |
+------------------------------------+------------------------------------+---------------+
```

### 6.2 Screen Design & Technical Specifications
*   *Purpose*: Coordinates public safety metrics, monitoring aggregate threat indicators across districts.
*   *Components*:
    *   *Spatiotemoral Geo Map*: Visualizes regional incident density hotspots.
    *   *Louvain Community Triage*: Lists active scam clusters and GNN similarity metrics.
    *   *System Telemetry Trackers*: Monitors model execution latencies and queue backlogs.
*   *Interactions*: Clicking on a map hotspot filters the Louvain index card list to display only related threat networks.

---

## SECTION 7: Bank & Institutional Dashboard Design

The Bank Dashboard allows partner bank analysts to manage transaction holds and monitor potential money-mule networks.

### 7.1 Wireframe: Bank Triage Dashboard Layout
```
+-----------------------------------------------------------------------------------------+
| [AEGIS GATEWAY: STATE BANK OF INDIA]                                 (Session: active)  |
+------------------+--------------------------------------+-------------------------------+
| PENDING HOLDS    | TRANSACTION RISK DETAIL              | AI INTERVENTION ADVISORY      |
|                  |                                      |                               |
| [Search account] | Account: ACC-992B1H                  | [RECOMMENDED ACTION]          |
|                  | Owner: R. Kumar (Unverified Profile)  | FREEZE INBOUND TRANSFER       |
| > ACC-992B1      | Balance Velocity: $8,500/hr          |                               |
|   Amount: $8,500 | Outward/Inward ratio: 0.98           | [RATIONALE]                   |
|   Hold: PENDING  | Linked Device Fingerprints: 2        | Transaction source has been   |
|                  |                                      | linked to active VoIP scam    |
| - ACC-084A1      | GNN RISK GRAPH                       | family RING-40A in Delhi.     |
|   Amount: $2,100 | (Mule ACC) --[1 hop]-- (Blacklist)   | Recovery index drops by 60%   |
|   Hold: ACTIVE   |                                      | if funds clear next hop.      |
|                  |                                      |                               |
| - ACC-991C2      | +----------------------------------+ | +---------------------------+ |
|   Amount: $4,500 | | [APPROVE TRANSACTION HOLD]        | | | Escalate to Police      | |
|   Hold: ACTIVE   | +----------------------------------+ | +---------------------------+ |
+------------------+--------------------------------------+-------------------------------+
```

### 7.2 Screen Design & Technical Specifications
*   *Purpose*: Displays hold requests, account profiles, and GNN risk scores.
*   *Components*: Holds triage table, risk details view, and an AI intervention advisor panel.
*   *States*: Active holds show locked status overlays on transactional records; unresolved holds highlight verification metrics.

---

## SECTION 8: Presentation Flow Specification (Hackathon Demo Run)

The presentation flow is designed to demonstrate the platform's core features within a 5-minute presentation window.

```
 Target Alert ──► Investigator Workspace ──► Institutional Block ──► Case Timeline Brief
```

### 8.1 Step 1: Ingestion & Mobile Warning Alert (Duration: 1 min)
*   **Active View**: Citizen App Viewport on Mobile.
*   **Action**: Simulate an incoming VoIP call. The app displays real-time transcription and voice verification features, flagging a voice clone warning.
*   **Judge Hook**: Shows the platform's ability to intercept threats at the edge before funds are transferred.

### 8.2 Step 2: Investigator Graph Workspace (Duration: 1.5 mins)
*   **Active View**: Police Investigator Dashboard.
*   **Action**: Click the incoming case file notification. The graph explorer opens to show the relationship between phone, device, and account nodes, tracing the money trail.
*   **Judge Hook**: Shows the dynamic Neo4j graph trace compiling unstructured telemetry into actionable relationship insights.

### 8.3 Step 3: Bank Triage & Hold Execution (Duration: 1.5 mins)
*   **Active View**: Bank Portal Dashboard.
*   **Action**: Show the HDFC/SBI bank queue where the transaction has been temporarily locked. Approve the hold request.
*   **Judge Hook**: Demonstrates the real-time API hold loop freeze capability.

### 8.4 Step 4: Final Briefing & Judicial Report Generation (Duration: 1 min)
*   **Active View**: Report Generation Panel.
*   **Action**: The AI assistant compiles the evidence logs and timelines into a signed prosecution brief, exporting it as a verified PDF.
*   **Judge Hook**: Shows a complete, legally admissible evidence chain of custody ready for prosecution.
