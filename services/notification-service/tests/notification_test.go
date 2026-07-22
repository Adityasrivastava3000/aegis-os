package tests

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/aegis-os/platform/services/notification-service/internal/handlers"
	"github.com/aegis-os/platform/services/notification-service/internal/utils"
	"github.com/aegis-os/platform/services/notification-service/internal/websocket"
	"github.com/gin-gonic/gin"
)

func init() {
	utils.InitLogger()
	gin.SetMode(gin.TestMode)
}

func mockSetup() *gin.Engine {
	hub := websocket.NewHub()
	go hub.Run()

	h := handlers.NewHandlers(hub)

	r := gin.New()
	v1 := r.Group("/api/v1/notifications")
	{
		v1.POST("/send", h.SendNotification)
		v1.POST("/broadcast", h.Broadcast)
	}
	return r
}

func TestSendNotificationValidation(t *testing.T) {
	r := mockSetup()

	w := httptest.NewRecorder()
	// Missing mandatory message field
	payload := `{"recipient_id": "client-id-082", "role": "POLICE"}`
	req, _ := http.NewRequest("POST", "/api/v1/notifications/send", strings.NewReader(payload))
	req.Header.Set("Content-Type", "application/json")
	r.ServeHTTP(w, req)

	if w.Code != http.StatusBadRequest {
		t.Errorf("Expected status 400 Bad Request, got %d", w.Code)
	}
}

func TestBroadcastEndpointPayload(t *testing.T) {
	r := mockSetup()

	w := httptest.NewRecorder()
	payload := `{"alert": "SOS_ALERT_Delhi"}`
	req, _ := http.NewRequest("POST", "/api/v1/notifications/broadcast", strings.NewReader(payload))
	req.Header.Set("Content-Type", "application/json")
	r.ServeHTTP(w, req)

	if w.Code != http.StatusOK {
		t.Errorf("Expected status 200 OK, got %d", w.Code)
	}

	var response map[string]interface{}
	_ = json.Unmarshal(w.Body.Bytes(), &response)
	if response["status"] != "BROADCAST_SENT" {
		t.Errorf("Expected BROADCAST_SENT status, got %v", response["status"])
	}
}
