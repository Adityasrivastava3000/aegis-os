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
	S3Endpoint   string
	S3AccessKey  string
	S3SecretKey  string
	S3BucketName string
	S3Secure     bool
}

func LoadConfig() *Config {
	port, _ := strconv.Atoi(getEnv("EVIDENCE_PORT", "8082"))
	s3Secure, _ := strconv.ParseBool(getEnv("S3_SECURE", "false"))

	return &Config{
		Port:         port,
		Host:         getEnv("EVIDENCE_HOST", "0.0.0.0"),
		DBUser:       getEnv("POSTGRES_USER", "db_admin"),
		DBPassword:   getEnv("POSTGRES_PASSWORD", "db_admin_secure_pass_placeholder"),
		DBName:       getEnv("POSTGRES_DB", "aegis_db"),
		DBHost:       getEnv("POSTGRES_HOST", "localhost"),
		DBPort:       getEnv("POSTGRES_PORT", "5432"),
		RedisAddr:    getEnv("REDIS_HOST", "localhost") + ":" + getEnv("REDIS_PORT", "6379"),
		RedisPass:    getEnv("REDIS_PASSWORD", ""),
		KafkaBrokers: getEnv("KAFKA_BROKERS", "localhost:9092"),
		OTLPEndpoint: getEnv("OTLP_ENDPOINT", "localhost:4317"),
		S3Endpoint:   getEnv("S3_ENDPOINT", "localhost:9000"),
		S3AccessKey:  getEnv("S3_ACCESS_KEY", "minio_admin"),
		S3SecretKey:  getEnv("S3_SECRET_KEY", "minio_secret_pass_placeholder"),
		S3BucketName: getEnv("S3_BUCKET_NAME", "aegis-evidence-vault"),
		S3Secure:     s3Secure,
	}
}

func getEnv(key, fallback string) string {
	if value, exists := os.LookupEnv(key); exists {
		return value
	}
	return fallback
}
