package middleware

import (
	"net/http"
	"regexp"
	"time"

	"github.com/gin-gonic/gin"
)

var (
	uuidRegex  = regexp.MustCompile("^[a-fA-F0-9]{8}-[a-fA-F0-9]{4}-4[a-fA-F0-9]{3}-[89abAB][a-fA-F0-9]{3}-[a-fA-F0-9]{12}$")
	phoneRegex = regexp.MustCompile(`^\+?[1-9]\d{1,14}$`)
)

func ValidateUUID(paramName string) gin.HandlerFunc {
	return func(c *gin.Context) {
		val := c.Param(paramName)
		if !uuidRegex.MatchString(val) {
			c.JSON(http.StatusBadRequest, gin.H{
				"error_code": "VALIDATION_ERROR",
				"message":    "Invalid resource identifier format.",
				"timestamp":  time.Now().Format(time.RFC3339),
				"validation_errors": []gin.H{
					{
						"field":  paramName,
						"reason": "Must be a valid UUID v4 configuration.",
					},
				},
			})
			c.Abort()
			return
		}
		c.Next()
	}
}

func ValidatePhoneQuery(paramName string) gin.HandlerFunc {
	return func(c *gin.Context) {
		val := c.Query(paramName)
		if val != "" && !phoneRegex.MatchString(val) {
			c.JSON(http.StatusBadRequest, gin.H{
				"error_code": "VALIDATION_ERROR",
				"message":    "Invalid phone number format.",
				"timestamp":  time.Now().Format(time.RFC3339),
				"validation_errors": []gin.H{
					{
						"field":  paramName,
						"reason": "Must match standard international telecom digits formats.",
					},
				},
			})
			c.Abort()
			return
		}
		c.Next()
	}
}
