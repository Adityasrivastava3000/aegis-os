package middleware

import (
	"fmt"
	"net/http"
	"time"

	"github.com/aegis-os/platform/services/gateway/internal/utils"
	"github.com/gin-gonic/gin"
	"go.uber.org/zap"
)

func RecoveryMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		defer func() {
			if err := recover(); err != nil {
				correlationID, _ := c.Get("correlation_id")

				utils.Log.Error("Panic recovered",
					zap.String("correlation_id", correlationID.(string)),
					zap.Any("error", err),
				)

				c.JSON(http.StatusInternalServerError, gin.H{
					"error_code": "INTERNAL_SERVER_ERROR",
					"message":    "An unexpected error occurred on the server.",
					"timestamp":  time.Now().Format(time.RFC3339),
				})
				c.Abort()
			}
		}()
		c.Next()
	}
}

func CustomErrorHandler() gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Next()

		if len(c.Errors) > 0 {
			err := c.Errors.Last()
			correlationID, _ := c.Get("correlation_id")

			utils.Log.Error("Gin handler error",
				zap.String("correlation_id", correlationID.(string)),
				zap.Error(err.Err),
			)

			c.JSON(http.StatusBadRequest, gin.H{
				"error_code": "BAD_REQUEST",
				"message":    err.Error(),
				"timestamp":  time.Now().Format(time.RFC3339),
			})
		}
	}
}
