package events

import (
	"context"
	"encoding/json"
	"time"

	"github.com/segmentio/kafka-go"
)

type EventProducer struct {
	writer *kafka.Writer
}

type EventPayload struct {
	EventID   string      `json:"event_id"`
	EventType string      `json:"event_type"`
	Timestamp time.Time   `json:"timestamp"`
	Data      interface{} `json:"data"`
}

func NewEventProducer(brokers string) *EventProducer {
	return &EventProducer{
		writer: &kafka.Writer{
			Addr:     kafka.TCP(brokers),
			Balancer: &kafka.LeastBytes{},
		},
	}
}

func (ep *EventProducer) PublishEvent(ctx context.Context, topic, eventType string, data interface{}) error {
	payload := EventPayload{
		EventID:   generateUUID(),
		EventType: eventType,
		Timestamp: time.Now(),
		Data:      data,
	}

	bytes, err := json.Marshal(payload)
	if err != nil {
		return err
	}

	return ep.writer.WriteMessages(ctx, kafka.Message{
		Topic: topic,
		Key:   []byte(eventType),
		Value: bytes,
	})
}

func (ep *EventProducer) Close() error {
	return ep.writer.Close()
}

func generateUUID() string {
	// Simple unique ID for mock purposes
	return time.Now().Format("20060102150405")
}
