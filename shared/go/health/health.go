package health

import (
	"context"
	"encoding/json"
	"net/http"
	"time"
)

type ServiceStatus struct {
	ServiceName string    `json:"service_name"`
	URL         string    `json:"url"`
	Status      string    `json:"status"` // UP, DOWN
	Timestamp   time.Time `json:"timestamp"`
}

type HealthAggregator struct {
	client   *http.Client
	services []ServiceStatus
}

func NewHealthAggregator() *HealthAggregator {
	return &HealthAggregator{
		client: &http.Client{Timeout: 2 * time.Second},
		services: []ServiceStatus{
			{ServiceName: "case-manager", URL: "http://case-manager:8081/healthz"},
			{ServiceName: "evidence-service", URL: "http://evidence-service:8082/api/v1/evidence/healthz"},
			{ServiceName: "graph-service", URL: "http://graph-service:8083/healthz"},
			{ServiceName: "bank-service", URL: "http://bank-service:8087/healthz"},
		},
	}
}

func (ha *HealthAggregator) AggregateHealth(ctx context.Context) ([]ServiceStatus, bool) {
	results := make([]ServiceStatus, len(ha.services))
	allHealthy := true

	for i, svc := range ha.services {
		req, _ := http.NewRequestWithContext(ctx, "GET", svc.URL, nil)
		resp, err := ha.client.Do(req)

		status := "DOWN"
		if err == nil && resp.StatusCode == http.StatusOK {
			status = "UP"
		} else {
			allHealthy = false
		}
		if resp != nil {
			_ = resp.Body.Close()
		}

		results[i] = ServiceStatus{
			ServiceName: svc.ServiceName,
			URL:         svc.URL,
			Status:      status,
			Timestamp:   time.Now(),
		}
	}

	return results, allHealthy
}
