package main

import (
	"context"
	"fmt"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/aegis-os/platform/services/graph-service/config"
	"github.com/aegis-os/platform/services/graph-service/internal/events"
	"github.com/aegis-os/platform/services/graph-service/internal/handlers"
	"github.com/aegis-os/platform/services/graph-service/internal/metrics"
	"github.com/aegis-os/platform/services/graph-service/internal/repository"
	"github.com/aegis-os/platform/services/graph-service/internal/service"
	"github.com/aegis-os/platform/services/graph-service/internal/telemetry"
	"github.com/aegis-os/platform/services/graph-service/internal/utils"
	"github.com/gin-gonic/gin"
	"github.com/go-redis/redis/v8"
	"go.opentelemetry.io/contrib/instrumentation/github.com/gin-gonic/gin/otelgin"
	"go.uber.org/zap"
)

func main() {
	// 1. Initialize Zap Logger
	utils.InitLogger()
	defer func() { _ = utils.Log.Sync() }()

	// 2. Load Configs
	cfg := config.LoadConfig()
	utils.Log.Info("Graph Intelligence Service starting...", zap.Int("port", cfg.Port))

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

	// 4. Initialize Neo4j Driver client
	neoRepo, err := repository.NewNeo4jRepository(cfg.Neo4jURI, cfg.Neo4jUser, cfg.Neo4jPass)
	if err != nil {
		utils.Log.Warn("Failed to connect to Neo4j graph database", zap.Error(err))
	} else {
		defer func() { _ = neoRepo.Close(context.Background()) }()
		utils.Log.Info("Neo4j database connection established successfully")
	}

	// 5. Initialize Redis Caching client
	rdb := redis.NewClient(&redis.Options{
		Addr:     cfg.RedisAddr,
		Password: cfg.RedisPass,
		DB:       0,
	})

	// 6. Initialize Kafka Producer & Consumer
	producer := events.NewEventProducer(cfg.KafkaBrokers)
	defer producer.Close()

	if neoRepo != nil {
		consumer := events.NewEventConsumer(cfg.KafkaBrokers, "aegis-graph-group", "scam.case.status", neoRepo)
		defer consumer.Close()
		// Start Kafka sync engine in a background thread
		go consumer.StartConsuming(context.Background())
	}

	// 7. Setup handlers
	svc := service.NewService(neoRepo, rdb, producer)
	h := handlers.NewHandlers(svc)

	// 8. Setup Router
	r := gin.New()
	r.Use(otelgin.Middleware("aegis-graph-service"))
	r.Use(gin.Recovery())
	r.Use(metrics.PrometheusMiddleware())

	v1 := r.Group("/api/v1/graph")
	{
		v1.POST("/entity", h.CreateEntity)
		v1.POST("/relationship", h.CreateRelationship)
		v1.GET("/neighbors", h.GetNeighbors)
		v1.GET("/path", h.FindPath)
		v1.GET("/risk", h.PropagateRisk)
	}

	srv := &http.Server{
		Addr:    fmt.Sprintf("%s:%d", cfg.Host, cfg.Port),
		Handler: r,
	}

	go func() {
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			utils.Log.Fatal("Graph Service crashed", zap.Error(err))
		}
	}()

	utils.Log.Info("Graph Intelligence Service is running and ready for traffic")

	// 9. Graceful Shutdown
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit

	utils.Log.Info("Shutting down Graph Service context...")

	shutdownCtx, shutdownCancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer shutdownCancel()

	if err := srv.Shutdown(shutdownCtx); err != nil {
		utils.Log.Fatal("Graph Service forced to shutdown", zap.Error(err))
	}

	utils.Log.Info("Graph Service exited gracefully")
}
