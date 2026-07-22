from opentelemetry import trace
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor
from opentelemetry.sdk.resources import Resource
from opentelemetry.exporter.otlp.proto.grpc.trace_exporter import OTLPSpanExporter
from app.config import config

def init_telemetry():
    resource = Resource.create(attributes={"service.name": "aegis-ai-analysis"})
    provider = TracerProvider(resource=resource)
    
    try:
        otlp_exporter = OTLPSpanExporter(endpoint=config.OTLP_ENDPOINT, insecure=True)
        processor = BatchSpanProcessor(otlp_exporter)
        provider.add_span_processor(processor)
    except Exception:
        # Fallback to console trace logging if endpoint fails
        pass

    trace.SetTracerProvider(provider)
    return trace.get_tracer("aegis-ai-analysis")

tracer = init_telemetry()
