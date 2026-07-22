import os

class Config:
    PORT: int = int(os.getenv("AI_PORT", 8084))
    HOST: str = os.getenv("AI_HOST", "0.0.0.0")
    REDIS_HOST: str = os.getenv("REDIS_HOST", "localhost")
    REDIS_PORT: int = int(os.getenv("REDIS_PORT", 6379))
    REDIS_PASSWORD: str = os.getenv("REDIS_PASSWORD", "")
    KAFKA_BROKERS: str = os.getenv("KAFKA_BROKERS", "localhost:9092")
    QDRANT_HOST: str = os.getenv("QDRANT_HOST", "localhost")
    QDRANT_PORT: int = int(os.getenv("QDRANT_PORT", 6333))
    QDRANT_API_KEY: str = os.getenv("QDRANT_API_KEY", "")
    OTLP_ENDPOINT: str = os.getenv("OTLP_ENDPOINT", "http://localhost:4317")
    MODEL_DEVICE: str = os.getenv("MODEL_DEVICE", "cpu") # cpu or cuda
    WHISPER_MODEL: str = os.getenv("WHISPER_MODEL", "openai/whisper-tiny")
    EMBEDDING_MODEL: str = os.getenv("EMBEDDING_MODEL", "all-MiniLM-L6-v2")

config = Config()
