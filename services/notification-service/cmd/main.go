package main

import (
	"context"
	"fmt"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/aegis-os/platform/services/notification-service/config"
	"github.com/aegis-os/platform/services/notification-service/internal/events"
	"github.com/aegis-os/platform/services/notification-service/internal/handlers"
	"github.com/aegis-os/platform/services/notification-service/internal/metrics"
	"github.com/aegis-os/platform/services/notification-service/internal/telemetry"
	"github.com/aegis-os/platform/services/notification-service/internal/utils"
	"github.com/aegis-os/platform/services/notification-service/internal/websocket"
	"github.com/gin-gonic/gin"
	"go.opentelemetry.io/contrib/instrumentation/github.com/gin-gonic/gin/otelgin"
	"go.uber.org/zap"
)

func main() {
	// 1. Initialize Zap Logger
	utils.InitLogger()
	defer func() { _ = utils.Log.Sync() }()

	// 2. Load Configs
	cfg := config.LoadConfig()
	utils.Log.Info("Notification Service starting...", zap.Int("port", cfg.Port))

	// 3. OpenTelemetry Tracer Provider
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	tp, err := telemetry.InitTracer(ctx, cfg.OTLPEndpoint)
	if err != nil {
		utils.Log.Warn("Failed to initialize OpenTelemetry tracer, metrics will run fallback logs", zap.Error(err))
	} else {
		defer func() {
			if err := tp.Shutdown(context.Background()); err != nil {
				utils.Log.Error("Error shutting down TracerProvider", zap.Error(err))
			}
		}()
	}

	// 4. Initialize WebSocket Hub
	hub := websocket.NewHub()
	go hub.Run()

	// 5. Initialize Kafka Producer & Consumer
	producer := events.NewEventProducer(cfg.KafkaBrokers)
	defer producer.Close()

	consumer := events.NewEventConsumer(cfg.KafkaBrokers, "aegis-notifications-group", "scam.case.status", hub, producer)
	defer consumer.Close()
	// Run Kafka alerts listener loop in background thread
	go consumer.StartConsuming(context.Background())

	// 6. Bind Handlers and Gin paths
	h := handlers.NewHandlers(hub)

	r := gin.New()
	r.Use(otelgin.Middleware("aegis-notification-service"))
	r.Use(gin.Recovery())
	r.Use(metrics.PrometheusMiddleware())

	v1 := r.Group("/api/v1/notifications")
	{
		v1.GET("/connect", h.ConnectWebSocket)
		v1.POST("/send", h.SendNotification)
		v1.POST("/broadcast", h.Broadcast)
	}

	srv := &http.Server{
		Addr:    fmt.Sprintf("%s:%d", cfg.Host, cfg.Port),
		Handler: r,
	}

	go func() {
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			utils.Log.Fatal("Notification Service crashed", zap.Error(err))
		}
	}()

	utils.Log.Info("Notification Service is running and ready for WebSocket traffic")

	// 7. Graceful Shutdown
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit

	utils.Log.Info("Shutting down Notification Service context...")

	shutdownCtx, shutdownCancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer shutdownCancel()

	if err := srv.Shutdown(shutdownCtx); err != nil {
		utils.Log.Fatal("Notification Service forced to shutdown", zap.Error(err))
	}

	utils.Log.Info("Notification Service exited gracefully")
}
