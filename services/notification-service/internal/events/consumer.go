package events

import (
	"context"
	"encoding/json"
	"time"

	"github.com/aegis-os/platform/services/notification-service/internal/utils"
	"github.com/aegis-os/platform/services/notification-service/internal/websocket"
	"github.com/segmentio/kafka-go"
	"go.uber.org/zap"
)

type EventConsumer struct {
	reader   *kafka.Reader
	hub      *websocket.Hub
	producer *EventProducer
}

func NewEventConsumer(brokers, groupID, topic string, hub *websocket.Hub, producer *EventProducer) *EventConsumer {
	return &EventConsumer{
		reader: kafka.NewReader(kafka.ReaderConfig{
			Brokers:  []string{brokers},
			GroupID:  groupID,
			Topic:    topic,
			MinBytes: 10e3,
			MaxBytes: 10e6,
		}),
		hub:      hub,
		producer: producer,
	}
}

func (ec *EventConsumer) StartConsuming(ctx context.Context) {
	utils.Log.Info("Notification Service consuming Kafka topic alerts...")
	for {
		msg, err := ec.reader.ReadMessage(ctx)
		if err != nil {
			utils.Log.Error("Kafka read error in Notification Service", zap.Error(err))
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
	utils.Log.Info("Notification consumed event to route", zap.String("type", payload.EventType))

	// Map event alerts to role broadcasts
	alert := map[string]interface{}{
		"event":     payload.EventType,
		"timestamp": time.Now().Format(time.RFC3339),
		"details":   payload.Data,
	}

	switch payload.EventType {
	case "case.created":
		// Broadcast to police and command center
		ec.hub.BroadcastToRole("POLICE", alert)
		ec.hub.BroadcastToRole("COMMAND_CENTER", alert)
	case "graph.risk.updated":
		ec.hub.BroadcastToRole("BANK", alert)
		ec.hub.BroadcastToRole("COMMAND_CENTER", alert)
	case "investigation.completed":
		ec.hub.BroadcastAll(alert)
	}

	// Publish delivery confirmation metrics
	_ = ec.producer.PublishEvent(ctx, "scam.notification.status", "notification.sent", map[string]string{
		"event_type": payload.EventType,
		"status":     "DELIVERED",
	})
}

func (ec *EventConsumer) Close() error {
	return ec.reader.Close()
}
