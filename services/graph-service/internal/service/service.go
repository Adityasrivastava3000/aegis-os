package service

import (
	"context"
	"encoding/json"
	"time"

	"github.com/aegis-os/platform/services/graph-service/internal/events"
	"github.com/aegis-os/platform/services/graph-service/internal/repository"
	"github.com/go-redis/redis/v8"
)

type Service struct {
	repo     *repository.Neo4jRepository
	rdb      *redis.Client
	producer *events.EventProducer
}

func NewService(repo *repository.Neo4jRepository, rdb *redis.Client, producer *events.EventProducer) *Service {
	return &Service{
		repo:     repo,
		rdb:      rdb,
		producer: producer,
	}
}

func (s *Service) AddEntity(ctx context.Context, label, id string, props map[string]interface{}) error {
	err := s.repo.CreateEntity(ctx, label, id, props)
	if err != nil {
		return err
	}

	_ = s.producer.PublishEvent(ctx, "scam.graph.status", "graph.updated", map[string]interface{}{
		"action": "CREATE_NODE",
		"id":     id,
		"label":  label,
	})

	return nil
}

func (s *Service) AddRelationship(ctx context.Context, sLabel, sID, tLabel, tID, relType string, props map[string]interface{}) error {
	err := s.repo.CreateRelationship(ctx, sLabel, sID, tLabel, tID, relType, props)
	if err != nil {
		return err
	}

	_ = s.producer.PublishEvent(ctx, "scam.graph.status", "graph.updated", map[string]interface{}{
		"action":      "CREATE_RELATIONSHIP",
		"source_id":   sID,
		"target_id":   tID,
		"rel_type":    relType,
	})

	return nil
}

func (s *Service) GetNeighbors(ctx context.Context, nodeID string) (*repository.PathResult, error) {
	// Cache Check
	cacheKey := "graph:neighbors:" + nodeID
	val, err := s.rdb.Get(ctx, cacheKey).Result()
	if err == nil {
		var path repository.PathResult
		if err := json.Unmarshal([]byte(val), &path); err == nil {
			return &path, nil
		}
	}

	path, err := s.repo.GetNeighbors(ctx, nodeID)
	if err != nil {
		return nil, err
	}

	// Cache
	bytes, _ := json.Marshal(path)
	_ = s.rdb.Set(ctx, cacheKey, bytes, 10*time.Minute).Err()

	return path, nil
}

func (s *Service) FindShortestPath(ctx context.Context, startID, endID string) (*repository.PathResult, error) {
	cacheKey := "graph:path:" + startID + ":" + endID
	val, err := s.rdb.Get(ctx, cacheKey).Result()
	if err == nil {
		var path repository.PathResult
		if err := json.Unmarshal([]byte(val), &path); err == nil {
			return &path, nil
		}
	}

	path, err := s.repo.FindShortestPath(ctx, startID, endID)
	if err != nil {
		return nil, err
	}

	bytes, _ := json.Marshal(path)
	_ = s.rdb.Set(ctx, cacheKey, bytes, 10*time.Minute).Err()

	return path, nil
}

func (s *Service) PropagateRisk(ctx context.Context, accountHash string, sourceRisk float64) error {
	err := s.repo.PropagateRisk(ctx, accountHash, sourceRisk)
	if err != nil {
		return err
	}

	_ = s.producer.PublishEvent(ctx, "scam.graph.status", "graph.risk.updated", map[string]interface{}{
		"account_hash": accountHash,
		"risk_index":   sourceRisk,
	})

	return nil
}
