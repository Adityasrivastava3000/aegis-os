export interface MicroserviceHealth {
  name: string;
  status: "HEALTHY" | "DEGRADED" | "CRITICAL";
  cpu: number;
  memory: number;
  latency_ms: number;
  request_rate: number;
  error_rate: number;
}

export interface ModelTelemetry {
  name: string;
  version: string;
  status: "RUNNING" | "DEPLOYING" | "OFFLINE";
  accuracy: number;
  latency_ms: number;
  gpu_utilization: number;
  inference_queue: number;
}

export interface SecurityAlert {
  id: string;
  event: string;
  ip_address: string;
  timestamp: string;
  severity: "HIGH" | "MEDIUM" | "LOW";
  status: string;
}

export const initialMicroservices: MicroserviceHealth[] = [
  { name: "API Gateway", status: "HEALTHY", cpu: 12, memory: 128, latency_ms: 4, request_rate: 1500, error_rate: 0.00 },
  { name: "Authentication Service", status: "HEALTHY", cpu: 8, memory: 96, latency_ms: 8, request_rate: 220, error_rate: 0.00 },
  { name: "Case Service", status: "HEALTHY", cpu: 15, memory: 256, latency_ms: 12, request_rate: 120, error_rate: 0.00 },
  { name: "Evidence Service", status: "HEALTHY", cpu: 22, memory: 512, latency_ms: 35, request_rate: 85, error_rate: 0.00 },
  { name: "Graph Service", status: "HEALTHY", cpu: 28, memory: 1024, latency_ms: 48, request_rate: 45, error_rate: 0.00 },
  { name: "AI Analysis Service", status: "HEALTHY", cpu: 45, memory: 2048, latency_ms: 120, request_rate: 60, error_rate: 0.00 },
  { name: "Notification Service", status: "HEALTHY", cpu: 5, memory: 64, latency_ms: 2, request_rate: 980, error_rate: 0.00 },
  { name: "Banking Service", status: "HEALTHY", cpu: 10, memory: 192, latency_ms: 15, request_rate: 18, error_rate: 0.00 },
];

export const degradedMicroservices: MicroserviceHealth[] = [
  { name: "API Gateway", status: "HEALTHY", cpu: 15, memory: 130, latency_ms: 5, request_rate: 1480, error_rate: 0.00 },
  { name: "Authentication Service", status: "HEALTHY", cpu: 9, memory: 98, latency_ms: 9, request_rate: 215, error_rate: 0.00 },
  { name: "Case Service", status: "HEALTHY", cpu: 18, memory: 260, latency_ms: 15, request_rate: 118, error_rate: 0.00 },
  { name: "Evidence Service", status: "CRITICAL", cpu: 99, memory: 980, latency_ms: 1400, request_rate: 12, error_rate: 0.85 }, // Crash
  { name: "Graph Service", status: "DEGRADED", cpu: 65, memory: 1200, latency_ms: 320, request_rate: 22, error_rate: 0.12 },
  { name: "AI Analysis Service", status: "HEALTHY", cpu: 46, memory: 2050, latency_ms: 122, request_rate: 58, error_rate: 0.00 },
  { name: "Notification Service", status: "HEALTHY", cpu: 6, memory: 66, latency_ms: 3, request_rate: 960, error_rate: 0.00 },
  { name: "Banking Service", status: "HEALTHY", cpu: 12, memory: 195, latency_ms: 16, request_rate: 16, error_rate: 0.00 },
];

export const initialModels: ModelTelemetry[] = [
  { name: "VoiceCloneShield", version: "v1.4", status: "RUNNING", accuracy: 0.985, latency_ms: 85, gpu_utilization: 42, inference_queue: 0 },
  { name: "WarrantVerify", version: "v2.1", status: "RUNNING", accuracy: 0.920, latency_ms: 120, gpu_utilization: 35, inference_queue: 1 },
  { name: "YOLO-BankInsignia", version: "v4.0", status: "RUNNING", accuracy: 0.950, latency_ms: 45, gpu_utilization: 28, inference_queue: 0 },
];

export const securityAlerts: SecurityAlert[] = [
  { id: "sec-01", event: "Brute Force Attempt: Keycloak API Ingress", ip_address: "198.51.100.42", timestamp: "23:45", severity: "HIGH", status: "BLOCKED" },
  { id: "sec-02", event: "RBAC Validation Violation: Case Service", ip_address: "10.0.4.15", timestamp: "23:42", severity: "MEDIUM", status: "FLAGGED" },
  { id: "sec-03", event: "Rate Limit Exceeded: Gateway Route", ip_address: "203.0.113.88", timestamp: "23:38", severity: "LOW", status: "THROTTLED" },
];
