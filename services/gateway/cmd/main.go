package main

import (
	"context"
	"fmt"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/aegis-os/platform/services/gateway/config"
	"github.com/aegis-os/platform/services/gateway/handlers"
	"github.com/aegis-os/platform/services/gateway/internal/auth"
	"github.com/aegis-os/platform/services/gateway/internal/grpc"
	"github.com/aegis-os/platform/services/gateway/internal/ratelimit"
	"github.com/aegis-os/platform/services/gateway/internal/telemetry"
	"github.com/aegis-os/platform/services/gateway/internal/utils"
	"github.com/aegis-os/platform/services/gateway/router"
	"github.com/go-redis/redis/v8"
	"go.uber.org/zap"
)

func main() {
	// 1. Initialize Zap Logger
	utils.InitLogger()
	defer func() {
		_ = utils.Log.Sync()
	}()

	// 2. Load Configuration parameters
	cfg := config.LoadConfig()
	utils.Log.Info("Aegis OS API Gateway starting...", zap.Int("port", cfg.Port))

	// 3. Setup OpenTelemetry tracing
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

	// 4. Initialize Redis connection pool
	rdb := redis.NewClient(&redis.Options{
		Addr:     cfg.RedisAddr,
		Password: cfg.RedisPassword,
		DB:       0,
	})
	utils.Log.Info("Connecting to Redis rate limiter store...", zap.String("address", cfg.RedisAddr))

	// 5. Connect downstream gRPC service clients
	grpcManager, err := grpc.NewClientManager(cfg.CaseManagerTarget)
	if err != nil {
		utils.Log.Warn("Failed to connect downstream gRPC client manager on target", zap.String("target", cfg.CaseManagerTarget), zap.Error(err))
	} else {
		defer grpcManager.Close()
		utils.Log.Info("Downstream gRPC services connected successfully")
	}

	// 6. Setup helper frameworks (Auth, Limiter, Health check)
	limiter := ratelimit.NewRateLimiter(rdb)
	validator := auth.NewTokenValidator(cfg.KeycloakRealm)
	health := handlers.NewHealthHandler(rdb)

	// 7. Initialize routing engine
	r := router.SetupRouter(cfg, limiter, validator, health)

	srv := &http.Server{
		Addr:    fmt.Sprintf("%s:%d", cfg.Host, cfg.Port),
		Handler: r,
	}

	// 8. Execute HTTP Server inside a background thread
	go func() {
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			utils.Log.Fatal("API Gateway server crashed", zap.Error(err))
		}
	}()

	utils.Log.Info("API Gateway is running and ready for traffic")

	// 9. Implement Graceful Shutdown listener
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit

	utils.Log.Info("Shutting down API Gateway server context...")

	shutdownCtx, shutdownCancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer shutdownCancel()

	if err := srv.Shutdown(shutdownCtx); err != nil {
		utils.Log.Fatal("Gateway server forced to shutdown", zap.Error(err))
	}

	utils.Log.Info("API Gateway exited gracefully")
}
