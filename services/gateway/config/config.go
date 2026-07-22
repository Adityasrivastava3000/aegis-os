package config

import (
	"os"
	"strconv"
)

type Config struct {
	Port              int
	Host              string
	RedisAddr         string
	RedisPassword     string
	KeycloakURL       string
	KeycloakRealm     string
	KeycloakClientID  string
	KeycloakSecret    string
	OTLPEndpoint      string
	PrometheusPort    int
	CaseManagerTarget string
}

func LoadConfig() *Config {
	port, _ := strconv.Atoi(getEnv("GATEWAY_PORT", "8080"))
	promPort, _ := strconv.Atoi(getEnv("PROMETHEUS_PORT", "9090"))

	return &Config{
		Port:              port,
		Host:              getEnv("GATEWAY_HOST", "0.0.0.0"),
		RedisAddr:         getEnv("REDIS_HOST", "localhost") + ":" + getEnv("REDIS_PORT", "6379"),
		RedisPassword:     getEnv("REDIS_PASSWORD", ""),
		KeycloakURL:       getEnv("KEYCLOAK_URL", "http://localhost:8080/auth"),
		KeycloakRealm:     getEnv("KEYCLOAK_REALM", "AegisPublicSafety"),
		KeycloakClientID:  getEnv("KEYCLOAK_CLIENT_ID", "aegis-gateway"),
		KeycloakSecret:    getEnv("KEYCLOAK_CLIENT_SECRET", ""),
		OTLPEndpoint:      getEnv("OTLP_ENDPOINT", "localhost:4317"),
		PrometheusPort:    promPort,
		CaseManagerTarget: getEnv("CASE_MANAGER_TARGET", "localhost:50051"),
	}
}

func getEnv(key, fallback string) string {
	if value, exists := os.LookupEnv(key); exists {
		return value
	}
	return fallback
}
