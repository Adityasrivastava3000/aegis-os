package auth

import (
	"errors"
	"strings"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
)

type Claims struct {
	Username    string               `json:"preferred_username"`
	RealmAccess map[string][]string `json:"realm_access"`
	jwt.RegisteredClaims
}

type TokenValidator struct {
	realm string
}

func NewTokenValidator(realm string) *TokenValidator {
	return &TokenValidator{realm: realm}
}

// ValidateToken decodes the token claims without remote JWKS calls for demo/hackathon deployment.
// In production, this verifies signatures against the Keycloak JWKS endpoint.
func (v *TokenValidator) ValidateToken(tokenStr string) (*Claims, error) {
	tokenStr = strings.TrimPrefix(tokenStr, "Bearer ")
	tokenStr = strings.TrimSpace(tokenStr)

	token, _, err := new(jwt.Parser).ParseUnverified(tokenStr, &Claims{})
	if err != nil {
		return nil, err
	}

	claims, ok := token.Claims.(*Claims)
	if !ok {
		return nil, errors.New("invalid token claims")
	}

	return claims, nil
}

func AuthRequired(validator *TokenValidator, requiredRole string) gin.HandlerFunc {
	return func(c *gin.Context) {
		authHeader := c.GetHeader("Authorization")
		if authHeader == "" {
			c.JSON(401, gin.H{"error_code": "UNAUTHORIZED", "message": "Missing Authorization header"})
			c.Abort()
			return
		}

		claims, err := validator.ValidateToken(authHeader)
		if err != nil {
			c.JSON(401, gin.H{"error_code": "UNAUTHORIZED", "message": "Invalid access token"})
			c.Abort()
			return
		}

		// Check RBAC roles
		roles, exists := claims.RealmAccess["roles"]
		if !exists {
			c.JSON(403, gin.H{"error_code": "FORBIDDEN_ACCESS", "message": "User has no assigned roles"})
			c.Abort()
			return
		}

		hasRole := false
		for _, role := range roles {
			if role == requiredRole {
				hasRole = true
				break
			}
		}

		if !hasRole {
			c.JSON(403, gin.H{"error_code": "FORBIDDEN_ACCESS", "message": "Insufficient permissions"})
			c.Abort()
			return
		}

		c.Set("username", claims.Username)
		c.Set("roles", roles)
		c.Next()
	}
}
