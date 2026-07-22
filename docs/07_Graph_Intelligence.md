# 07. Graph Intelligence: Relational Mapping & Money Trails

This document explains the graph data models, Cypher queries, and network algorithms used in Aegis OS to trace money trails and detect fraud rings in real-time.

---

## 1. Graph Ontology (Schema Design)

Aegis OS maps data into nodes and relationships to easily query multi-layered fraud rings:

```mermaid
graph LR
    Citizen[Citizen Node] -->|OWNS| Account[Bank Account Node]
    Citizen -->|HAS_DEVICE| Device[Device Node]
    Citizen -->|USES_PHONE| Phone[Phone Node]
    
    Account -->|TRANSFERRED| Account2[Bank Account Node]
    Account2 -->|TRANSFERRED| Account3[Mule Account Node]
    
    Fraudster[Fraudster Node] -->|USES_PHONE| Phone2[Spoofed Phone Node]
```

### 1.1 Node Labels
*   `Citizen`: Contains name, phone, verified credentials, and local location coordinates.
*   `BankAccount`: Contains bank code, account number, balance, and holds status flags.
*   `Device`: Contains device fingerprints (IMEI, MAC address).
*   `Phone`: Contains phone number and carrier details.

### 1.2 Relationship Types
*   `OWNS`: Links `Citizen` nodes to `BankAccount` nodes.
*   `HAS_DEVICE`: Links `Citizen` nodes to `Device` nodes.
*   `TRANSFERRED`: Represents transaction events (properties: `amount`, `timestamp`, `channel`).
*   `ASSOCIATED_WITH`: Graph edges linking suspicious entities.

---

## 2. Advanced Cypher Operations

### 2.1 Shortest Path Query
When a suspicious transfer is initiated, the platform calculates if there is a link between the sender's account and a known mule account within 5 hops:

```cypher
MATCH p=shortestPath((src:BankAccount {account_number: $srcAcc})-[:TRANSFERRED*..5]->(dst:BankAccount {is_mule: true}))
RETURN p, length(p) AS hop_count
```
*   *Application*: If a path is found within 3 hops, the transaction risk score is instantly escalated.

### 2.2 Community Detection (Louvain Algorithm)
To identify coordinated fraud networks, we partition nodes into dense communities using the Louvain algorithm. Nodes with high inter-connectivity are marked as members of a single suspect syndicate.

```cypher
CALL gds.louvain.write({
  nodeProjection: 'BankAccount',
  relationshipProjection: {
    TRANSFERRED: {
      type: 'TRANSFERRED',
      orientation: 'UNDIRECTED',
      properties: 'amount'
    }
  },
  writeProperty: 'communityId'
})
YIELD communityCount, modularity, modularities
```
*   *Application*: Alerts investigators if a new account has high transaction volumes with members of a known community.

### 2.3 Downstream Risk Propagation
When a node is confirmed as a fraudster node, its risk propagates to all adjacent nodes down the transaction path:

```cypher
MATCH (fraudster:BankAccount {is_mule: true})-[r:TRANSFERRED]->(downstream:BankAccount)
SET downstream.risk_score = downstream.risk_score + (100.0 / toFloat(downstream.hop_distance_from_mule))
RETURN downstream.account_number, downstream.risk_score
```
*   *Application*: Automates holds on downstream mule accounts to prevent cash withdrawals before they can occur.
