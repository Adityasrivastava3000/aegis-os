package main

import (
	"context"
	"database/sql"
	"fmt"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/aegis-os/platform/services/bank-service/config"
	"github.com/aegis-os/platform/services/bank-service/internal/events"
	"github.com/aegis-os/platform/services/bank-service/internal/handlers"
	"github.com/aegis-os/platform/services/bank-service/internal/metrics"
	"github.com/aegis-os/platform/services/bank-service/internal/repository"
	"github.com/aegis-os/platform/services/bank-service/internal/service"
	"github.com/aegis-os/platform/services/bank-service/internal/telemetry"
	"github.com/aegis-os/platform/services/bank-service/internal/utils"
	"github.com/gin-gonic/gin"
	"github.com/go-redis/redis/v8"
	_ "github.com/lib/pq"
	"go.opentelemetry.io/contrib/instrumentation/github.com/gin-gonic/gin/otelgin"
	"go.uber.org/zap"
)

func main() {
	// 1. Initialize Zap Logger
	utils.InitLogger()
	defer func() { _ = utils.Log.Sync() }()

	// 2. Load Configs
	cfg := config.LoadConfig()
	utils.Log.Info("Banking Service is starting...", zap.Int("port", cfg.Port))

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

	// 4. Initialize PostgreSQL Connection
	dbSource := fmt.Sprintf("host=%s port=%s user=%s password=%s dbname=%s sslmode=disable",
		cfg.DBHost, cfg.DBPort, cfg.DBUser, cfg.DBPassword, cfg.DBName)
	db, err := sql.Open("postgres", dbSource)
	if err != nil {
		utils.Log.Fatal("Failed to open SQL Database connection", zap.Error(err))
	}
	defer db.Close()

	// 5. Initialize Redis Caching client
	rdb := redis.NewClient(&redis.Options{
		Addr:     cfg.RedisAddr,
		Password: cfg.RedisPass,
		DB:       0,
	})

	// 6. Initialize Kafka Producer & Consumer
	producer := events.NewEventProducer(cfg.KafkaBrokers)
	defer producer.Close()

	repo := repository.NewRepository(db)
	consumer := events.NewEventConsumer(cfg.KafkaBrokers, "aegis-bank-group", "scam.graph.status", repo)
	defer consumer.Close()
	// Start Kafka consumer in background thread
	go consumer.StartConsuming(context.Background())

	// 7. Setup handlers
	svc := service.NewService(repo, rdb, producer)
	h := handlers.NewHandlers(svc)

	// 8. Setup Router
	r := gin.New()
	r.Use(otelgin.Middleware("aegis-bank-service"))
	r.Use(gin.Recovery())
	r.Use(metrics.PrometheusMiddleware())

	v1 := r.Group("/api/v1/bank")
	{
		v1.POST("/verify-account", h.VerifyAccount)
		v1.POST("/freeze-account", h.FreezeAccount)
		v1.GET("/risk/:accountId", h.GetRiskScore)
	}

	srv := &http.Server{
		Addr:    fmt.Sprintf("%s:%d", cfg.Host, cfg.Port),
		Handler: r,
	}

	go func() {
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			utils.Log.Fatal("Banking Service crashed", zap.Error(err))
		}
	}()

	utils.Log.Info("Banking Service is running and ready for API traffic")

	// 9. Graceful Shutdown
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit

	utils.Log.Info("Shutting down Banking Service context...")

	shutdownCtx, shutdownCancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer shutdownCancel()

	if err := srv.Shutdown(shutdownCtx); err != nil {
		utils.Log.Fatal("Banking Service forced to shutdown", zap.Error(err))
	}

	utils.Log.Info("Banking Service exited gracefully")
}
