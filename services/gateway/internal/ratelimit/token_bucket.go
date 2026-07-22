package ratelimit

import (
	"context"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/go-redis/redis/v8"
)

type RateLimiter struct {
	rdb *redis.Client
}

func NewRateLimiter(rdb *redis.Client) *RateLimiter {
	return &RateLimiter{rdb: rdb}
}

func (rl *RateLimiter) Limit(capacity int64, refillRate float64) gin.HandlerFunc {
	return func(c *gin.Context) {
		ctx := context.Background()
		clientIP := c.ClientIP()
		key := "rate:limit:ip:" + clientIP

		now := time.Now().Unix()

		// Transaction logic to evaluate and update tokens
		pipe := rl.rdb.TxPipeline()
		hGetTokens := pipe.HGet(ctx, key, "tokens")
		hGetLast := pipe.HGet(ctx, key, "last_updated")
		_, _ = pipe.Exec(ctx)

		var tokens int64 = capacity
		var lastUpdated int64 = now

		tokensStr, err1 := hGetTokens.Result()
		lastUpdatedStr, err2 := hGetLast.Result()

		if err1 == nil && err2 == nil {
			tVal, _ := strconv.ParseInt(tokensStr, 10, 64)
			lVal, _ := strconv.ParseInt(lastUpdatedStr, 10, 64)

			elapsed := now - lVal
			refilled := float64(elapsed) * refillRate
			tokens = int64(float64(tVal) + refilled)
			if tokens > capacity {
				tokens = capacity
			}
		}

		if tokens < 1 {
			c.JSON(429, gin.H{
				"error_code": "RATE_LIMIT_EXCEEDED",
				"message":    "Rate limit exceeded. Please try again later.",
			})
			c.Abort()
			return
		}

		// Decrement token
		tokens--
		pipe2 := rl.rdb.TxPipeline()
		pipe2.HSet(ctx, key, "tokens", tokens)
		pipe2.HSet(ctx, key, "last_updated", now)
		pipe2.Expire(ctx, key, 1*time.Hour)
		_, _ = pipe2.Exec(ctx)

		c.Next()
	}
}
