package repository

import (
	"context"

	"github.com/neo4j/neo4j-go-driver/v5/neo4j"
)

type GraphNode struct {
	ID    string                 `json:"id"`
	Label string                 `json:"label"`
	Props map[string]interface{} `json:"properties"`
}

type GraphEdge struct {
	Source string                 `json:"source"`
	Target string                 `json:"target"`
	Type   string                 `json:"type"`
	Props  map[string]interface{} `json:"properties"`
}

type PathResult struct {
	Nodes []GraphNode `json:"nodes"`
	Edges []GraphEdge `json:"edges"`
}

func (r *Neo4jRepository) CreateEntity(ctx context.Context, label, id string, props map[string]interface{}) error {
	session := r.driver.NewSession(ctx, neo4j.SessionConfig{AccessMode: neo4j.AccessModeWrite})
	defer session.Close(ctx)

	// Set dynamic properties merging ID checks
	query := `MERGE (n:` + label + ` {uuid: $id}) SET n += $props`
	_, err := session.Run(ctx, query, map[string]interface{}{
		"id":    id,
		"props": props,
	})
	return err
}

func (r *Neo4jRepository) CreateRelationship(ctx context.Context, sourceLabel, sourceID, targetLabel, targetID, relType string, props map[string]interface{}) error {
	session := r.driver.NewSession(ctx, neo4j.SessionConfig{AccessMode: neo4j.AccessModeWrite})
	defer session.Close(ctx)

	query := `
		MATCH (s:` + sourceLabel + ` {uuid: $sourceID})
		MATCH (t:` + targetLabel + ` {uuid: $targetID})
		MERGE (s)-[r:` + relType + `]->(t)
		SET r += $props
	`
	_, err := session.Run(ctx, query, map[string]interface{}{
		"sourceID": sourceID,
		"targetID": targetID,
		"props":    props,
	})
	return err
}

func (r *Neo4jRepository) GetNeighbors(ctx context.Context, nodeID string) (*PathResult, error) {
	session := r.driver.NewSession(ctx, neo4j.SessionConfig{AccessMode: neo4j.AccessModeRead})
	defer session.Close(ctx)

	query := `
		MATCH (n {uuid: $nodeID})-[r]-(m)
		RETURN n, r, m LIMIT 50
	`
	res, err := session.Run(ctx, query, map[string]interface{}{"nodeID": nodeID})
	if err != nil {
		return nil, err
	}

	path := &PathResult{
		Nodes: []GraphNode{},
		Edges: []GraphEdge{},
	}

	nodeMap := make(map[string]bool)

	for res.Next(ctx) {
		record := res.Record()
		nNode, _ := record.Get("n")
		mNode, _ := record.Get("m")
		rRel, _ := record.Get("r")

		nVal := nNode.(neo4j.Node)
		mVal := mNode.(neo4j.Node)
		rVal := rRel.(neo4j.Relationship)

		// Parse nodes safely
		if !nodeMap[nVal.Props["uuid"].(string)] {
			path.Nodes = append(path.Nodes, GraphNode{
				ID:    nVal.Props["uuid"].(string),
				Label: nVal.Labels[0],
				Props: nVal.Props,
			})
			nodeMap[nVal.Props["uuid"].(string)] = true
		}

		if !nodeMap[mVal.Props["uuid"].(string)] {
			path.Nodes = append(path.Nodes, GraphNode{
				ID:    mVal.Props["uuid"].(string),
				Label: mVal.Labels[0],
				Props: mVal.Props,
			})
			nodeMap[mVal.Props["uuid"].(string)] = true
		}

		// Parse edge
		path.Edges = append(path.Edges, GraphEdge{
			Source: nVal.Props["uuid"].(string),
			Target: mVal.Props["uuid"].(string),
			Type:   rVal.Type,
			Props:  rVal.Props,
		})
	}

	return path, nil
}

func (r *Neo4jRepository) FindShortestPath(ctx context.Context, startID, endID string) (*PathResult, error) {
	session := r.driver.NewSession(ctx, neo4j.SessionConfig{AccessMode: neo4j.AccessModeRead})
	defer session.Close(ctx)

	query := `
		MATCH (s {uuid: $startID}), (t {uuid: $endID})
		MATCH p = shortestPath((s)-[*1..6]-(t))
		RETURN p
	`
	res, err := session.Run(ctx, query, map[string]interface{}{
		"startID": startID,
		"endID":   endID,
	})
	if err != nil {
		return nil, err
	}

	path := &PathResult{
		Nodes: []GraphNode{},
		Edges: []GraphEdge{},
	}

	if res.Next(ctx) {
		record := res.Record()
		pVal, _ := record.Get("p")
		neoPath := pVal.(neo4j.Path)

		for _, node := range neoPath.Nodes {
			path.Nodes = append(path.Nodes, GraphNode{
				ID:    node.Props["uuid"].(string),
				Label: node.Labels[0],
				Props: node.Props,
			})
		}

		for _, rel := range neoPath.Relationships {
			// Find start/end node references in paths maps
			path.Edges = append(path.Edges, GraphEdge{
				Source: rel.StartId, // Using Neo4j internal node keys as fallback in path tracing
				Target: rel.EndId,
				Type:   rel.Type,
				Props:  rel.Props,
			})
		}
	}

	return path, nil
}

func (r *Neo4jRepository) PropagateRisk(ctx context.Context, accountHash string, sourceRisk float64) error {
	session := r.driver.NewSession(ctx, neo4j.SessionConfig{AccessMode: neo4j.AccessModeWrite})
	defer session.Close(ctx)

	// Propagate risk scores across payment connections: risk = sourceRisk * 0.8 decay limit per hop
	query := `
		MATCH (a:Account {uuid: $accountHash})-[r:TRANSFERRED_TO]->(b:Account)
		SET b.risk_index = CASE WHEN b.risk_index IS NULL THEN $sourceRisk * 0.80 ELSE CASE WHEN (b.risk_index + ($sourceRisk * 0.80)) > 1.0 THEN 1.0 ELSE (b.risk_index + ($sourceRisk * 0.80)) END END
		RETURN b.uuid, b.risk_index
	`
	_, err := session.Run(ctx, query, map[string]interface{}{
		"accountHash": accountHash,
		"sourceRisk":  sourceRisk,
	})
	return err
}
