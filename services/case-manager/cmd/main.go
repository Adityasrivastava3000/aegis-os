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

	"github.com/aegis-os/platform/services/case-manager/config"
	"github.com/aegis-os/platform/services/case-manager/internal/events"
	"github.com/aegis-os/platform/services/case-manager/internal/handlers"
	"github.com/aegis-os/platform/services/case-manager/internal/metrics"
	"github.com/aegis-os/platform/services/case-manager/internal/repository"
	"github.com/aegis-os/platform/services/case-manager/internal/service"
	"github.com/aegis-os/platform/services/case-manager/internal/telemetry"
	"github.com/aegis-os/platform/services/case-manager/internal/utils"
	"github.com/gin-gonic/gin"
	"github.com/go-redis/redis/v8"
	_ "github.com/lib/pq"
	"go.opentelemetry.io/contrib/instrumentation/github.com/gin-gonic/gin/otelgin"
	"go.uber.org/zap"
)

func main() {
	// 1. Init Logger
	utils.InitLogger()
	defer func() { _ = utils.Log.Sync() }()

	// 2. Load Config
	cfg := config.LoadConfig()
	utils.Log.Info("Case Manager service starting...", zap.Int("port", cfg.Port))

	// 3. Init Tracer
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

	// 4. Init SQL Database Connection
	dbSource := fmt.Sprintf("host=%s port=%s user=%s password=%s dbname=%s sslmode=disable",
		cfg.DBHost, cfg.DBPort, cfg.DBUser, cfg.DBPassword, cfg.DBName)
	db, err := sql.Open("postgres", dbSource)
	if err != nil {
		utils.Log.Fatal("Failed to open SQL Database connection", zap.Error(err))
	}
	defer db.Close()

	db.SetMaxOpenConns(25)
	db.SetMaxIdleConns(5)
	db.SetConnMaxLifetime(5 * time.Minute)

	// 5. Init Redis Connection
	rdb := redis.NewClient(&redis.Options{
		Addr:     cfg.RedisAddr,
		Password: cfg.RedisPass,
		DB:       0,
	})

	// 6. Init Kafka Producer
	producer := events.NewEventProducer(cfg.KafkaBrokers)
	defer producer.Close()

	// 7. Wire Repository & Business Services
	repo := repository.NewRepository(db)
	svc := service.NewService(repo, rdb, producer)
	h := handlers.NewHandlers(svc)

	// 8. Setup Router
	r := gin.New()
	r.Use(otelgin.Middleware("aegis-case-manager"))
	r.Use(gin.Recovery())
	r.Use(metrics.PrometheusMiddleware())

	// Bind REST paths
	v1 := r.Group("/api/v1")
	{
		v1.POST("/cases", h.CreateCase)
		v1.GET("/cases", h.ListCases)
		v1.GET("/cases/:id", h.GetCase)
		v1.PUT("/cases/:id", h.UpdateCase)
		v1.PATCH("/cases/:id/status", h.PatchStatus)
		v1.PATCH("/cases/:id/priority", h.PatchPriority)
		v1.POST("/cases/:id/assign", h.AssignInvestigator)
		v1.POST("/cases/:id/timeline", h.AddTimeline)
		v1.GET("/cases/:id/timeline", h.GetTimeline)
		v1.POST("/cases/:id/notes", h.AddNote)
		v1.DELETE("/cases/:id", h.DeleteCase)
	}

	srv := &http.Server{
		Addr:    fmt.Sprintf("%s:%d", cfg.Host, cfg.Port),
		Handler: r,
	}

	go func() {
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			utils.Log.Fatal("Case Manager crashed", zap.Error(err))
		}
	}()

	utils.Log.Info("Case Manager is running and ready for traffic")

	// 9. Graceful Shutdown
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit

	utils.Log.Info("Shutting down Case Manager context...")

	shutdownCtx, shutdownCancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer shutdownCancel()

	if err := srv.Shutdown(shutdownCtx); err != nil {
		utils.Log.Fatal("Case Manager forced to shutdown", zap.Error(err))
	}

	utils.Log.Info("Case Manager exited gracefully")
}
