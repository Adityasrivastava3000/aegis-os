package config

import (
	"os"
	"strconv"
)

type Config struct {
	Port         int
	Host         string
	Neo4jURI     string
	Neo4jUser    string
	Neo4jPass    string
	RedisAddr    string
	RedisPass    string
	KafkaBrokers string
	OTLPEndpoint string
}

func LoadConfig() *Config {
	port, _ := strconv.Atoi(getEnv("GRAPH_PORT", "8083"))

	return &Config{
		Port:         port,
		Host:         getEnv("GRAPH_HOST", "0.0.0.0"),
		Neo4jURI:     getEnv("NEO4J_URI", "bolt://localhost:7687"),
		Neo4jUser:    getEnv("NEO4J_USER", "neo4j"),
		Neo4jPass:    getEnv("NEO4J_PASSWORD", "neo4j_secure_pass_placeholder"),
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
