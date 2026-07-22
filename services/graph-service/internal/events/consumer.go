package events

import (
	"context"
	"encoding/json"
	"time"

	"github.com/aegis-os/platform/services/graph-service/internal/repository"
	"github.com/aegis-os/platform/services/graph-service/internal/utils"
	"github.com/segmentio/kafka-go"
	"go.uber.org/zap"
)

type EventConsumer struct {
	reader *kafka.Reader
	repo   *repository.Neo4jRepository
}

type KafkaCaseEvent struct {
	CaseID        string  `json:"case_id"`
	Status        string  `json:"status"`
	SeverityScore float64 `json:"severity_score"`
}

func NewEventConsumer(brokers, groupID, topic string, repo *repository.Neo4jRepository) *EventConsumer {
	return &EventConsumer{
		reader: kafka.NewReader(kafka.ReaderConfig{
			Brokers:  []string{brokers},
			GroupID:  groupID,
			Topic:    topic,
			MinBytes: 10e3, // 10KB
			MaxBytes: 10e6, // 10MB
		}),
		repo: repo,
	}
}

func (ec *EventConsumer) StartConsuming(ctx context.Context) {
	utils.Log.Info("Graph Synchronizer starting Kafka consumption loops...")
	for {
		msg, err := ec.reader.ReadMessage(ctx)
		if err != nil {
			utils.Log.Error("Kafka read error in Graph Service", zap.Error(err))
			time.Sleep(2 * time.Second)
			continue
		}

		utils.Log.Info("Graph Sync consumed event notification", zap.String("key", string(msg.Key)))

		var payload EventPayload
		if err := json.Unmarshal(msg.Value, &payload); err != nil {
			utils.Log.Error("Failed to parse Kafka event payload", zap.Error(err))
			continue
		}

		ec.processEvent(ctx, payload)
	}
}

func (ec *EventConsumer) processEvent(ctx context.Context, payload EventPayload) {
	switch payload.EventType {
	case "case.created":
		bytes, _ := json.Marshal(payload.Data)
		var caseData KafkaCaseEvent
		if err := json.Unmarshal(bytes, &caseData); err == nil {
			err = ec.repo.CreateEntity(ctx, "Case", caseData.CaseID, map[string]interface{}{
				"case_id":        caseData.CaseID,
				"status":         caseData.Status,
				"severity_score": caseData.SeverityScore,
			})
			if err != nil {
				utils.Log.Error("Failed to synchronize case node creation in Neo4j", zap.Error(err))
			}
		}
	}
}

func (ec *EventConsumer) Close() error {
	return ec.reader.Close()
}
