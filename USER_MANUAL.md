# User Manual & Operating Guide: Aegis OS

This manual provides operating instructions for Citizens, Police Investigators, Bank Analysts, and System Administrators using the Aegis OS portals.

---

## 1. Citizen User Manual
* **Creating an Account**: Click **Register**, enter your details, and complete Keycloak phone OTP verification.
* **Filing a Scam Incident**: Navigate to **New Case**, describe the incident, add suspect details, and attach audio or document files.
* **Emergency SOS**: Tap the red **Emergency SOS** button on the dashboard to immediately request a lock on your linked bank accounts.

---

## 2. Investigator Operating Manual
* **Reviewing Cases**: Log in using your officer badge ID (`BADGE-1902`) to view active cases.
* **Inspecting Transaction Graphs**: Click **Graph View** to inspect transaction networks in Cytoscape. Red nodes represent flagged accounts.
* **Manual Account Holds**: Click **Dispatch Hold Request** to send an emergency freeze request to partner banks.

---

## 3. Bank Officer Manual
* **Managing Hold Registries**: Log in to the Bank Portal to view incoming hold requests.
* **Approving/Releasing Holds**: Review evidence attached to a hold request and click **Confirm Hold** to lock funds or **Release Hold** to clear the account.

---

## 4. Admin Manual
* **Monitoring System Metrics**: Use the Admin Console to track microservice health, latency graphs, and memory footprints.
* **Testing Failover**: Use the **Failure Simulation Control** panel to simulate service outages and test recovery procedures.
