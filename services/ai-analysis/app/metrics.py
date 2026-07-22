from prometheus_client import Counter, Histogram

INFERENCE_REQUESTS = Counter(
    "ai_inference_requests_total",
    "Total AI model inference requests executed.",
    ["endpoint", "status"]
)

INFERENCE_LATENCY = Histogram(
    "ai_inference_latency_seconds",
    "Latency of AI model inferences in seconds.",
    ["endpoint"]
)
