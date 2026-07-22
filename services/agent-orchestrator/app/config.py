import os

class Config:
    PORT: int = int(os.getenv("AGENT_PORT", 8085))
    HOST: str = os.getenv("AGENT_HOST", "0.0.0.0")
    REDIS_HOST: str = os.getenv("REDIS_HOST", "localhost")
    REDIS_PORT: int = int(os.getenv("REDIS_PORT", 6379))
    REDIS_PASSWORD: str = os.getenv("REDIS_PASSWORD", "")
    KAFKA_BROKERS: str = os.getenv("KAFKA_BROKERS", "localhost:9092")
    OTLP_ENDPOINT: str = os.getenv("OTLP_ENDPOINT", "http://localhost:4317")
    CASE_MANAGER_URL: str = os.getenv("CASE_MANAGER_URL", "http://localhost:8081")
    AI_ANALYSIS_URL: str = os.getenv("AI_ANALYSIS_URL", "http://localhost:8084")
    GRAPH_SERVICE_URL: str = os.getenv("GRAPH_SERVICE_URL", "http://localhost:8083")

config = Config()
