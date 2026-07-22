from prometheus_client import Counter, Gauge

AGENT_EXECUTIONS = Counter(
    "agent_executions_total",
    "Total number of times an agent has been executed.",
    ["agent_name", "status"]
)

AGENT_CONFIDENCE = Gauge(
    "agent_confidence_score",
    "Confidence score of the last agent execution.",
    ["agent_name"]
)
