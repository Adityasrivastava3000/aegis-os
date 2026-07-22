from fastapi import FastAPI
from prometheus_client import make_asgi_app
from app.config import config
from app.utils.logger import log
from app.routers.routers import router, embedding_wrapper
from app.events.kafka import KafkaSyncManager

app = FastAPI(
    title="Aegis OS AI Analysis Service",
    description="Microservice performing multi-modal AI models inference",
    version="1.0.0"
)

# 1. Register Prometheus metrics endpoint path
metrics_app = make_asgi_app()
app.mount("/metrics", metrics_app)

# 2. Register routers
app.include_router(router)

# 3. Setup background Kafka manager
kafka_sync = KafkaSyncManager()

@app.on_event("startup")
async def startup_event():
    log.info("Starting AI Analysis Service initialization...")
    
    # Pre-load embedding models on startup
    embedding_wrapper.load()
    
    # Start Kafka sync loops
    kafka_sync.start()

@app.on_event("shutdown")
async def shutdown_event():
    log.info("Shutting down AI Analysis Service components...")
    if kafka_sync.consumer:
        kafka_sync.consumer.close()
    if kafka_sync.producer:
        kafka_sync.producer.close()
