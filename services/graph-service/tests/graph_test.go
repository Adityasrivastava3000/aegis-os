package tests

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/aegis-os/platform/services/graph-service/internal/handlers"
	"github.com/aegis-os/platform/services/graph-service/internal/service"
	"github.com/aegis-os/platform/services/graph-service/internal/utils"
	"github.com/gin-gonic/gin"
)

func init() {
	utils.InitLogger()
	gin.SetMode(gin.TestMode)
}

func mockSetup() *gin.Engine {
	// Initialize router with mock handler setups
	svc := service.NewService(nil, nil, nil)
	h := handlers.NewHandlers(svc)

	r := gin.New()
	v1 := r.Group("/api/v1/graph")
	{
		v1.POST("/entity", h.CreateEntity)
		v1.GET("/neighbors", h.GetNeighbors)
	}
	return r
}

func TestCreateEntityValidation(t *testing.T) {
	r := mockSetup()

	w := httptest.NewRecorder()
	// Missing mandatory parameters
	payload := `{"properties": {"vulnerability_score": 0.85}}`
	req, _ := http.NewRequest("POST", "/api/v1/graph/entity", strings.NewReader(payload))
	req.Header.Set("Content-Type", "application/json")
	r.ServeHTTP(w, req)

	if w.Code != http.StatusBadRequest {
		t.Errorf("Expected status 400 Bad Request, got %d", w.Code)
	}
}

func TestNeighborsEndpointQueryCheck(t *testing.T) {
	r := mockSetup()

	w := httptest.NewRecorder()
	// Request without node_id param
	req, _ := http.NewRequest("GET", "/api/v1/graph/neighbors", nil)
	r.ServeHTTP(w, req)

	if w.Code != http.StatusBadRequest {
		t.Errorf("Expected status 400 Bad Request, got %d", w.Code)
	}

	var response map[string]interface{}
	_ = json.Unmarshal(w.Body.Bytes(), &response)
	if response["error"] != "node_id parameter is required" {
		t.Errorf("Expected node_id required error description, got %v", response["error"])
	}
}
