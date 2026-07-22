package config

import (
	"os"
	"strconv"
)

type Config struct {
	Port         int
	Host         string
	DBUser       string
	DBPassword   string
	DBName       string
	DBHost       string
	DBPort       string
	RedisAddr    string
	RedisPass    string
	KafkaBrokers string
	OTLPEndpoint string
}

func LoadConfig() *Config {
	port, _ := strconv.Atoi(getEnv("CASE_MANAGER_PORT", "8081"))

	return &Config{
		Port:         port,
		Host:         getEnv("CASE_MANAGER_HOST", "0.0.0.0"),
		DBUser:       getEnv("POSTGRES_USER", "db_admin"),
		DBPassword:   getEnv("POSTGRES_PASSWORD", "db_admin_secure_pass_placeholder"),
		DBName:       getEnv("POSTGRES_DB", "aegis_db"),
		DBHost:       getEnv("POSTGRES_HOST", "localhost"),
		DBPort:       getEnv("POSTGRES_PORT", "5432"),
		RedisAddr:    getEnv("REDIS_HOST", "localhost") + ":" + getEnv("REDIS_PORT", "6379"),
		RedisPass:    getEnv("REDIS_PASSWORD", ""),
		KafkaBrokers: getEnv("KAFKA_BROKERS", "localhost:9092"),
		OTLPEndpoint: getEnv("OTLP_ENDPOINT", "localhost:4317"),
	}
}

func getEnv(key, fallback string) string {
	if value, exists := os.LookupEnv(key); exists {
		return value
	}
	return fallback
}
