from fastapi import FastAPI
from prometheus_client import make_asgi_app
from app.utils.logger import log
from app.routers.routers import router
from app.events.kafka import KafkaAgentSync

app = FastAPI(
    title="Aegis OS Multi-Agent Orchestrator",
    description="Cognitive orchestrator service executing LangGraph workflows",
    version="1.0.0"
)

# 1. Prometheus Metrics endpoint
metrics_app = make_asgi_app()
app.mount("/metrics", metrics_app)

# 2. Include Routers
app.include_router(router)

kafka_sync = KafkaAgentSync()

@app.on_event("startup")
async def startup_event():
    log.info("Starting Multi-Agent Orchestrator initialized...")
    kafka_sync.start()

@app.on_event("shutdown")
async def shutdown_event():
    log.info("Shutting down Multi-Agent Orchestrator components...")
    if kafka_sync.consumer:
        kafka_sync.consumer.close()
    if kafka_sync.producer:
        kafka_sync.producer.close()
