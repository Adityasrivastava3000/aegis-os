package events

import (
	"context"
	"encoding/json"
	"time"

	"github.com/aegis-os/platform/services/bank-service/internal/repository"
	"github.com/aegis-os/platform/services/bank-service/internal/utils"
	"github.com/segmentio/kafka-go"
	"go.uber.org/zap"
)

type EventConsumer struct {
	reader *kafka.Reader
	repo   *repository.Repository
}

type KafkaRiskEvent struct {
	AccountHash string  `json:"account_hash"`
	RiskIndex   float64 `json:"risk_index"`
}

func NewEventConsumer(brokers, groupID, topic string, repo *repository.Repository) *EventConsumer {
	return &EventConsumer{
		reader: kafka.NewReader(kafka.ReaderConfig{
			Brokers:  []string{brokers},
			GroupID:  groupID,
			Topic:    topic,
			MinBytes: 10e3,
			MaxBytes: 10e6,
		}),
		repo: repo,
	}
}

func (ec *EventConsumer) StartConsuming(ctx context.Context) {
	utils.Log.Info("Banking Intelligence consuming Kafka event alerts...")
	for {
		msg, err := ec.reader.ReadMessage(ctx)
		if err != nil {
			utils.Log.Error("Kafka read error in Banking Service", zap.Error(err))
			time.Sleep(2 * time.Second)
			continue
		}

		var payload EventPayload
		if err := json.Unmarshal(msg.Value, &payload); err != nil {
			utils.Log.Error("Failed to decode Kafka message payload", zap.Error(err))
			continue
		}

		ec.processEvent(ctx, payload)
	}
}

func (ec *EventConsumer) processEvent(ctx context.Context, payload EventPayload) {
	if payload.EventType == "graph.risk.updated" {
		bytes, _ := json.Marshal(payload.Data)
		var riskEvent KafkaRiskEvent
		if err := json.Unmarshal(bytes, &riskEvent); err == nil {
			utils.Log.Info("Syncing risk index update for bank account", zap.String("hash", riskEvent.AccountHash), zap.Float64("risk", riskEvent.RiskIndex))
			
			// Find account by number/hash reference and update risk
			acc, err := ec.repo.GetAccountByNumber(ctx, riskEvent.AccountHash)
			if err == nil && acc != nil {
				_ = ec.repo.UpdateAccountRisk(ctx, acc.ID, riskEvent.RiskIndex)
			}
		}
	}
}

func (ec *EventConsumer) Close() error {
	return ec.reader.Close()
}
