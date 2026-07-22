package config

import (
	"os"
	"strconv"
)

type Config struct {
	Port         int
	Host         string
	RedisAddr    string
	RedisPass    string
	KafkaBrokers string
	OTLPEndpoint string
	FCMServerKey string
	SMTPHost     string
	SMTPPort     int
	SMTPUser     string
	SMTPPass     string
	TwilioSID    string
	TwilioAuth   string
}

func LoadConfig() *Config {
	port, _ := strconv.Atoi(getEnv("NOTIFICATION_PORT", "8086"))
	smtpPort, _ := strconv.Atoi(getEnv("SMTP_PORT", "587"))

	return &Config{
		Port:         port,
		Host:         getEnv("NOTIFICATION_HOST", "0.0.0.0"),
		RedisAddr:    getEnv("REDIS_HOST", "localhost") + ":" + getEnv("REDIS_PORT", "6379"),
		RedisPass:    getEnv("REDIS_PASSWORD", ""),
		KafkaBrokers: getEnv("KAFKA_BROKERS", "localhost:9092"),
		OTLPEndpoint: getEnv("OTLP_ENDPOINT", "localhost:4317"),
		FCMServerKey: getEnv("FCM_SERVER_KEY", "fcm_mock_key_placeholder"),
		SMTPHost:     getEnv("SMTP_HOST", "smtp.gmail.com"),
		SMTPPort:     smtpPort,
		SMTPUser:     getEnv("SMTP_USER", "mock_email@gmail.com"),
		SMTPPass:     getEnv("SMTP_PASSWORD", "mock_email_pass"),
		TwilioSID:    getEnv("TWILIO_ACCOUNT_SID", "ACmock_sid"),
		TwilioAuth:   getEnv("TWILIO_AUTH_TOKEN", "mock_auth_token"),
	}
}

func getEnv(key, fallback string) string {
	if value, exists := os.LookupEnv(key); exists {
		return value
	}
	return fallback
}
