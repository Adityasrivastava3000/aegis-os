package metrics

import (
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/prometheus/client_golang/prometheus"
	"github.com/prometheus/client_golang/prometheus/promauto"
)

var (
	HttpRequestsTotal = promauto.NewCounterVec(
		prometheus.CounterOpts{
			Name: "case_manager_http_requests_total",
			Help: "Total HTTP requests processed by Case Manager.",
		},
		[]string{"path", "method", "status"},
	)

	HttpRequestDuration = promauto.NewHistogramVec(
		prometheus.HistogramOpts{
			Name:    "case_manager_http_request_duration_seconds",
			Help:    "HTTP request duration inside Case Manager.",
			Buckets: prometheus.DefBuckets,
		},
		[]string{"path", "method"},
	)
)

func PrometheusMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		start := time.Now()
		c.Next()
		duration := time.Since(start).Seconds()

		status := strconv.Itoa(c.Writer.Status())
		path := c.FullPath()
		if path == "" {
			path = "unknown"
		}

		HttpRequestsTotal.WithLabelValues(path, c.Request.Method, status).Inc()
		HttpRequestDuration.WithLabelValues(path, c.Request.Method).Observe(duration)
	}
}
