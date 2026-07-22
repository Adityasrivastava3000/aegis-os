package tests

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"github.com/aegis-os/platform/services/case-manager/config"
	"github.com/aegis-os/platform/services/case-manager/internal/dto"
	"github.com/aegis-os/platform/services/case-manager/internal/events"
	"github.com/aegis-os/platform/services/case-manager/internal/handlers"
	"github.com/aegis-os/platform/services/case-manager/internal/repository"
	"github.com/aegis-os/platform/services/case-manager/internal/service"
	"github.com/aegis-os/platform/services/case-manager/internal/utils"
	"github.com/gin-gonic/gin"
	"github.com/go-redis/redis/v8"
)

func init() {
	utils.InitLogger()
	gin.SetMode(gin.TestMode)
}

func mockSetup(t *testing.T) (*gin.Engine, *redis.Client) {
	cfg := config.LoadConfig()
	rdb := redis.NewClient(&redis.Options{
		Addr: cfg.RedisAddr,
	})

	// Mock DB is omitted in unit test checks for simplicity.
	// We instantiate the router with a dummy handler set.
	producer := events.NewEventProducer(cfg.KafkaBrokers)
	repo := repository.NewRepository(nil)
	svc := service.NewService(repo, rdb, producer)
	h := handlers.NewHandlers(svc)

	r := gin.New()
	v1 := r.Group("/api/v1")
	{
		v1.POST("/cases", h.CreateCase)
		v1.GET("/cases/:id", h.GetCase)
	}

	return r, rdb
}

func TestMockCreateCaseValidation(t *testing.T) {
	r, _ := mockSetup(t)

	w := httptest.NewRecorder()
	// Submit invalid status payload
	payload := `{"status": "INVALID", "severity_score": 12.0}`
	req, _ := http.NewRequest("POST", "/api/v1/cases", strings.NewReader(payload))
	req.Header.Set("Content-Type", "application/json")
	r.ServeHTTP(w, req)

	if w.Code != http.StatusBadRequest {
		t.Errorf("Expected status 400 Bad Request, got %d", w.Code)
	}

	var response map[string]interface{}
	_ = json.Unmarshal(w.Body.Bytes(), &response)
	if response["error_code"] != "VALIDATION_ERROR" {
		t.Errorf("Expected validation error prefix, got %v", response["error_code"])
	}
}

func TestRedisSummaryCachingSerialization(t *testing.T) {
	_, rdb := mockSetup(t)
	ctx := context.Background()

	testCase := dto.CaseResponse{
		ID:            "case-uuid-4481",
		CreatedAt:     time.Now(),
		UpdatedAt:     time.Now(),
		Status:        "ANALYZING",
		SeverityScore: 0.94,
	}

	bytes, _ := json.Marshal(testCase)
	err := rdb.Set(ctx, "case:summary:case-uuid-4481", bytes, 1*time.Minute).Err()
	if err != nil {
		t.Logf("Redis not running in local test environment, skipping cache verification loop: %v", err)
		return
	}

	val, err := rdb.Get(ctx, "case:summary:case-uuid-4481").Result()
	if err != nil {
		t.Fatalf("Failed to fetch cached data: %v", err)
	}

	var result dto.CaseResponse
	_ = json.Unmarshal([]byte(val), &result)

	if result.ID != testCase.ID || result.Status != testCase.Status {
		t.Errorf("Cached data does not match original payload structures")
	}

	_ = rdb.Del(ctx, "case:summary:case-uuid-4481")
}
