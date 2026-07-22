package service

import (
	"context"
	"encoding/json"
	"time"

	"github.com/aegis-os/platform/services/case-manager/internal/dto"
	"github.com/aegis-os/platform/services/case-manager/internal/events"
	"github.com/aegis-os/platform/services/case-manager/internal/repository"
	"github.com/go-redis/redis/v8"
)

type Service struct {
	repo     *repository.Repository
	rdb      *redis.Client
	producer *events.EventProducer
}

func NewService(repo *repository.Repository, rdb *redis.Client, producer *events.EventProducer) *Service {
	return &Service{
		repo:     repo,
		rdb:      rdb,
		producer: producer,
	}
}

func (s *Service) CreateCase(ctx context.Context, req dto.CreateCaseRequest) (*dto.CaseResponse, error) {
	res, err := s.repo.CreateCase(ctx, req)
	if err != nil {
		return nil, err
	}

	// Cache in Redis
	bytes, _ := json.Marshal(res)
	_ = s.rdb.Set(ctx, "case:summary:"+res.ID, bytes, 5*time.Minute).Err()

	// Publish Kafka event
	_ = s.producer.PublishEvent(ctx, "scam.case.status", "case.created", res)

	return res, nil
}

func (s *Service) GetCase(ctx context.Context, id string) (*dto.CaseResponse, error) {
	// Try cache first
	val, err := s.rdb.Get(ctx, "case:summary:"+id).Result()
	if err == nil {
		var res dto.CaseResponse
		if err := json.Unmarshal([]byte(val), &res); err == nil {
			return &res, nil
		}
	}

	res, err := s.repo.GetCase(ctx, id)
	if err != nil {
		return nil, err
	}

	// Set cache
	bytes, _ := json.Marshal(res)
	_ = s.rdb.Set(ctx, "case:summary:"+id, bytes, 5*time.Minute).Err()

	return res, nil
}

func (s *Service) ListCases(ctx context.Context, status string, page, limit int) ([]dto.CaseResponse, error) {
	return s.repo.ListCases(ctx, status, page, limit)
}

func (s *Service) UpdateCase(ctx context.Context, id string, req dto.UpdateCaseRequest) (*dto.CaseResponse, error) {
	res, err := s.repo.UpdateCase(ctx, id, req)
	if err != nil {
		return nil, err
	}

	// Invalidate Cache
	_ = s.rdb.Del(ctx, "case:summary:"+id).Err()

	// Set fresh cache
	bytes, _ := json.Marshal(res)
	_ = s.rdb.Set(ctx, "case:summary:"+id, bytes, 5*time.Minute).Err()

	// Publish Kafka event
	_ = s.producer.PublishEvent(ctx, "scam.case.status", "case.updated", res)

	return res, nil
}

func (s *Service) PatchStatus(ctx context.Context, id, status string) error {
	err := s.repo.PatchStatus(ctx, id, status)
	if err != nil {
		return err
	}

	_ = s.rdb.Del(ctx, "case:summary:"+id).Err()

	eventType := "case.updated"
	if status == "CLOSED" {
		eventType = "case.closed"
	}
	_ = s.producer.PublishEvent(ctx, "scam.case.status", eventType, map[string]string{"case_id": id, "status": status})

	return nil
}

func (s *Service) PatchPriority(ctx context.Context, id string, severity float64) error {
	err := s.repo.PatchPriority(ctx, id, severity)
	if err != nil {
		return err
	}

	_ = s.rdb.Del(ctx, "case:summary:"+id).Err()
	_ = s.producer.PublishEvent(ctx, "scam.case.status", "case.priority.updated", map[string]interface{}{"case_id": id, "severity_score": severity})

	return nil
}

func (s *Service) AssignInvestigator(ctx context.Context, id, invID string) error {
	err := s.repo.AssignInvestigator(ctx, id, invID)
	if err != nil {
		return err
	}

	_ = s.rdb.Del(ctx, "case:summary:"+id).Err()
	_ = s.producer.PublishEvent(ctx, "scam.case.status", "case.assigned", map[string]string{"case_id": id, "investigator_id": invID})

	return nil
}

func (s *Service) DeleteCase(ctx context.Context, id string) error {
	err := s.repo.DeleteCase(ctx, id)
	if err != nil {
		return err
	}

	_ = s.rdb.Del(ctx, "case:summary:"+id).Err()
	return nil
}

func (s *Service) AddTimeline(ctx context.Context, id, event string) (*dto.TimelineResponse, error) {
	res, err := s.repo.AddTimeline(ctx, id, event)
	if err != nil {
		return nil, err
	}

	_ = s.producer.PublishEvent(ctx, "scam.case.status", "case.timeline.updated", res)
	return res, nil
}

func (s *Service) GetTimeline(ctx context.Context, id string) ([]dto.TimelineResponse, error) {
	return s.repo.GetTimeline(ctx, id)
}

func (s *Service) AddNote(ctx context.Context, id, note string) error {
	return s.repo.AddNote(ctx, id, note)
}
