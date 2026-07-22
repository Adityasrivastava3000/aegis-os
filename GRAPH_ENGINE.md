# Graph Engine & Network Analytics Specification: Aegis OS

This document details the graph data models, Cypher queries, and network algorithms executed in Neo4j by Aegis OS to trace money trails and detect fraud rings.

---

## 1. Graph Data Model

```mermaid
graph LR
    Citizen[Citizen Node] -->|OWNS| Account1[Bank Account Node]
    Citizen -->|HAS_DEVICE| Device[Device Node]
    
    Account1 -->|TRANSFERRED| Account2[Bank Account Node]
    Account2 -->|TRANSFERRED| Account3[Mule Account Node]
    
    Fraudster[Fraudster Node] -->|OWNS| Account3
```

---

## 2. Core Cypher Graph Queries

### 2.1 Shortest-Path Trace (Mule Detection)
Calculates if a transaction path links an account to a known mule node within 5 hops:

```cypher
MATCH p=shortestPath((src:BankAccount {account_number: $srcAcc})-[:TRANSFERRED*..5]->(dst:BankAccount {is_mule: true}))
RETURN p, length(p) AS hop_count
```

### 2.2 Louvain Community Detection (Fraud Ring Clustering)
Groups accounts into dense networks based on transaction activity to uncover organized fraud rings:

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
YIELD communityCount, modularity
```

### 2.3 Downstream Risk Propagation
When a node is confirmed as a mule account, its risk score propagates to all downstream nodes:

```cypher
MATCH (mule:BankAccount {is_mule: true})-[r:TRANSFERRED]->(downstream:BankAccount)
SET downstream.risk_score = downstream.risk_score + (100.0 / toFloat(downstream.hop_distance_from_mule))
RETURN downstream.account_number, downstream.risk_score
```
