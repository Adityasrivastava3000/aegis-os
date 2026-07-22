package router

import (
	"net/http"
	"time"

	"github.com/aegis-os/platform/services/gateway/config"
	"github.com/aegis-os/platform/services/gateway/handlers"
	"github.com/aegis-os/platform/services/gateway/internal/auth"
	"github.com/aegis-os/platform/services/gateway/internal/metrics"
	"github.com/aegis-os/platform/services/gateway/internal/ratelimit"
	"github.com/aegis-os/platform/services/gateway/middleware"
	"github.com/gin-gonic/gin"
	"github.com/prometheus/client_golang/prometheus/promhttp"
	"go.opentelemetry.io/contrib/instrumentation/github.com/gin-gonic/gin/otelgin"
)

func SetupRouter(cfg *config.Config, limiter *ratelimit.RateLimiter, validator *auth.TokenValidator, health *handlers.HealthHandler) *gin.Engine {
	r := gin.New()

	// 1. Global Middlewares
	r.Use(otelgin.Middleware("aegis-gateway"))
	r.Use(middleware.CorrelationIDMiddleware())
	r.Use(middleware.RequestLoggerMiddleware())
	r.Use(middleware.RecoveryMiddleware())
	r.Use(middleware.CustomErrorHandler())
	r.Use(metrics.PrometheusMiddleware())

	// 2. Metrics Export Endpoint
	r.GET("/metrics", gin.WrapH(promhttp.Handler()))

	// 3. Health check Probes
	r.GET("/healthz", health.Liveness)
	r.GET("/readiness", health.Readiness)

	// 4. WebSocket Upgrade Endpoint
	r.GET("/v1/alerts/connect", handlers.UpgradeWebSocket)

	// 5. REST APIs (Mock Handlers for Verification & Tests)
	v1 := r.Group("/api/v1")
	{
		// Authenticated access endpoints
		v1.POST("/auth/login", func(c *gin.Context) {
			c.JSON(http.StatusOK, gin.H{
				"access_token":  "mock_keycloak_token_jwt",
				"refresh_token": "mock_refresh_token_jwt",
				"expires_in":    900,
			})
		})

		// Complaints Submission (Rate limited)
		v1.POST("/complaints/submit", limiter.Limit(10, 0.166), func(c *gin.Context) {
			c.JSON(http.StatusCreated, gin.H{
				"case_id": "7a9b1c2d-3e4f-4a9b-8c7d-6e5f4a3b2c1d",
				"status":  "INITIATED",
			})
		})

		// Investigator Case Management (Protected by auth validation and RBAC roles check)
		cases := v1.Group("/cases")
		cases.Use(auth.AuthRequired(validator, "ROLE_INVESTIGATOR"))
		{
			cases.GET("", func(c *gin.Context) {
				c.JSON(http.StatusOK, gin.H{
					"total_count": 1,
					"cases": []gin.H{
						{
							"case_id":        "7a9b1c2d-3e4f-4a9b-8c7d-6e5f4a3b2c1d",
							"status":         "ANALYZING",
							"severity_score": 0.94,
						},
					},
				})
			})

			cases.GET("/:id", middleware.ValidateUUID("id"), func(c *gin.Context) {
				c.JSON(http.StatusOK, gin.H{
					"case_id":        c.Param("id"),
					"status":         "ANALYZING",
					"severity_score": 0.94,
					"timeline": []gin.H{
						{
							"event":     "VOICE_CLONE_WARNING",
							"timestamp": time.Now().Format(time.RFC3339),
						},
					},
				})
			})
		}

		// Bank Holds Integration (API Key / Token verification)
		bank := v1.Group("/integrations/bank")
		{
			bank.POST("/hold", func(c *gin.Context) {
				apiKey := c.GetHeader("X-Aegis-Api-Key")
				if apiKey == "" {
					c.JSON(http.StatusUnauthorized, gin.H{"error_code": "UNAUTHORIZED", "message": "Missing API Key header"})
					return
				}
				c.JSON(http.StatusOK, gin.H{
					"hold_id": "9a8b7c6d-5e4f-4a3b-2c1d-0e9f8a7b6c5d",
					"status":  "ACTIVE",
				})
			})
		}
	}

	return r
}
