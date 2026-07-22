package tests

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"github.com/aegis-os/platform/services/bank-service/internal/handlers"
	"github.com/aegis-os/platform/services/bank-service/internal/providers"
	"github.com/aegis-os/platform/services/bank-service/internal/repository"
	"github.com/aegis-os/platform/services/bank-service/internal/service"
	"github.com/aegis-os/platform/services/bank-service/internal/utils"
	"github.com/gin-gonic/gin"
)

func init() {
	utils.InitLogger()
	gin.SetMode(gin.TestMode)
}

func mockSetup() *gin.Engine {
	// Initialize router with dummy repository and service setups
	repo := repository.NewRepository(nil)
	svc := service.NewService(repo, nil, nil)
	h := handlers.NewHandlers(svc)

	r := gin.New()
	v1 := r.Group("/api/v1/bank")
	{
		v1.POST("/verify-account", h.VerifyAccount)
		v1.POST("/freeze-account", h.FreezeAccount)
	}
	return r
}

func TestVerifyAccountValidation(t *testing.T) {
	r := mockSetup()

	w := httptest.NewRecorder()
	// Missing mandatory parameters
	payload := `{"bank_code": "SBI"}`
	req, _ := http.NewRequest("POST", "/api/v1/bank/verify-account", strings.NewReader(payload))
	req.Header.Set("Content-Type", "application/json")
	r.ServeHTTP(w, req)

	if w.Code != http.StatusBadRequest {
		t.Errorf("Expected status 400 Bad Request, got %d", w.Code)
	}
}

func TestMockNPCIVerificationGateway(t *testing.T) {
	mockNPCI := providers.NewMockNPCIGateway("SBI")
	ctx := context.Background()

	res, err := mockNPCI.VerifyAccount(ctx, "9998887776", "SBIN0001234")
	if err != nil {
		t.Fatalf("NPCI validation failed: %v", err)
	}

	if !res.IsValid {
		t.Errorf("Expected account to be verified as valid")
	}

	if res.AccountName != "Known Money Mule ACC" {
		t.Errorf("Expected Mule ACC tag, got %s", res.AccountName)
	}
}

func TestMockNPCIFreezeGateway(t *testing.T) {
	mockNPCI := providers.NewMockNPCIGateway("HDFC")
	ctx := context.Background()

	res, err := mockNPCI.FreezeAccount(ctx, "111222333444")
	if err != nil {
		t.Fatalf("Freeze action failed: %v", err)
	}

	if res.Status != "ACTIVE" {
		t.Errorf("Expected hold status to be ACTIVE, got %s", res.Status)
	}
}
