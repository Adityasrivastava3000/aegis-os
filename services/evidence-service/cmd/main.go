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

	"github.com/aegis-os/platform/services/evidence-service/config"
	"github.com/aegis-os/platform/services/evidence-service/internal/events"
	"github.com/aegis-os/platform/services/evidence-service/internal/handlers"
	"github.com/aegis-os/platform/services/evidence-service/internal/metrics"
	"github.com/aegis-os/platform/services/evidence-service/internal/repository"
	"github.com/aegis-os/platform/services/evidence-service/internal/service"
	"github.com/aegis-os/platform/services/evidence-service/internal/storage"
	"github.com/aegis-os/platform/services/evidence-service/internal/telemetry"
	"github.com/aegis-os/platform/services/evidence-service/internal/utils"
	"github.com/gin-gonic/gin"
	"github.com/go-redis/redis/v8"
	_ "github.com/lib/pq"
	"go.opentelemetry.io/contrib/instrumentation/github.com/gin-gonic/gin/otelgin"
	"go.uber.org/zap"
)

func main() {
	// 1. Initialize structured logging
	utils.InitLogger()
	defer func() { _ = utils.Log.Sync() }()

	// 2. Load configs
	cfg := config.LoadConfig()
	utils.Log.Info("Evidence Service is starting...", zap.Int("port", cfg.Port))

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

	// 4. Initialize Database Connection
	dbSource := fmt.Sprintf("host=%s port=%s user=%s password=%s dbname=%s sslmode=disable",
		cfg.DBHost, cfg.DBPort, cfg.DBUser, cfg.DBPassword, cfg.DBName)
	db, err := sql.Open("postgres", dbSource)
	if err != nil {
		utils.Log.Fatal("Failed to open SQL Database connection", zap.Error(err))
	}
	defer db.Close()

	// 5. Initialize Redis Caches Client
	rdb := redis.NewClient(&redis.Options{
		Addr:     cfg.RedisAddr,
		Password: cfg.RedisPass,
		DB:       0,
	})

	// 6. Initialize MinIO client
	minioClient, err := storage.NewMinioClient(cfg.S3Endpoint, cfg.S3AccessKey, cfg.S3SecretKey, cfg.S3BucketName, cfg.S3Secure)
	if err != nil {
		utils.Log.Warn("Failed to initialize MinIO object storage connection client", zap.Error(err))
	} else {
		utils.Log.Info("MinIO object storage client successfully connected")
	}

	// 7. Initialize Kafka Producer
	producer := events.NewEventProducer(cfg.KafkaBrokers)
	defer producer.Close()

	// 8. Setup service dependencies
	repo := repository.NewRepository(db)
	svc := service.NewService(repo, rdb, minioClient, producer)
	h := handlers.NewHandlers(svc)

	// 9. Setup Gin routes
	r := gin.New()
	r.Use(otelgin.Middleware("aegis-evidence-service"))
	r.Use(gin.Recovery())
	r.Use(metrics.PrometheusMiddleware())

	v1 := r.Group("/api/v1/evidence")
	{
		v1.POST("/upload/init", h.InitUpload)
		v1.PUT("/upload/:id/chunk", h.UploadChunk)
		v1.POST("/upload/:id/complete", h.CompleteUpload)
		v1.GET("/:id", h.GetEvidence)
		v1.GET("/:id/metadata", h.GetMetadata)
		v1.GET("/:id/download", h.GetDownloadURL)
		v1.POST("/:id/verify", h.VerifyEvidence)
		v1.DELETE("/:id", h.DeleteEvidence)
		v1.GET("/case/:caseId", h.GetCaseEvidence)
	}

	srv := &http.Server{
		Addr:    fmt.Sprintf("%s:%d", cfg.Host, cfg.Port),
		Handler: r,
	}

	go func() {
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			utils.Log.Fatal("Evidence Service crashed", zap.Error(err))
		}
	}()

	utils.Log.Info("Evidence Service is running and ready for traffic")

	// 10. Graceful Shutdown
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit

	utils.Log.Info("Shutting down Evidence Service context...")

	shutdownCtx, shutdownCancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer shutdownCancel()

	if err := srv.Shutdown(shutdownCtx); err != nil {
		utils.Log.Fatal("Evidence Service forced to shutdown", zap.Error(err))
	}

	utils.Log.Info("Evidence Service exited gracefully")
}
