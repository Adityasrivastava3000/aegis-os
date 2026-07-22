"use client";

import { useQuery } from "@tanstack/react-query";
import { useAdminStore } from "@/store/adminStore";
import {
  initialMicroservices,
  degradedMicroservices,
  MicroserviceHealth,
} from "@/lib/adminDemo";
import { Shield, ArrowLeft, Server } from "lucide-react";
import Link from "next/link";

export default function ServiceHealthPage() {
  const { activeFailureMode } = useAdminStore();

  const { data: services } = useQuery<MicroserviceHealth[]>({
    queryKey: ["microservices-health", activeFailureMode],
    queryFn: async () => {
      // Simulate real-time loading: if activeFailureMode, load degraded states
      return activeFailureMode ? degradedMicroservices : initialMicroservices;
    },
  });

  return (
    <div className="min-h-screen bg-[hsl(224,71%,4%)] p-6 md:p-10 flex flex-col justify-between overflow-x-hidden">
      <div className="max-w-5xl mx-auto w-full space-y-8 flex-1">
        {/* Navigation */}
        <div className="flex items-center justify-between">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 text-xs text-gray-400 hover:text-white transition"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Executive Console
          </Link>
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-brand-primary" />
            <span className="font-mono text-xs uppercase font-bold text-gray-400">
              Services Node
            </span>
          </div>
        </div>

        {/* Title */}
        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight">
            System Infrastructure Health
          </h1>
          <p className="text-xs text-gray-400">
            Real-time CPU/RAM footprint, HTTP latency tracking, and message
            broker queue sizes.
          </p>
        </div>

        {/* Service Registry List Grid */}
        <div className="glass-panel rounded-xl border-white/10 overflow-hidden text-xs">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 bg-white/2 uppercase tracking-wider text-[10px] text-gray-400 font-semibold">
                <th className="p-4">Microservice</th>
                <th className="p-4">Status</th>
                <th className="p-4">CPU Utilization</th>
                <th className="p-4">RAM Allocation</th>
                <th className="p-4">Latency (ms)</th>
                <th className="p-4">HTTP Request rate</th>
                <th className="p-4">Error rate</th>
              </tr>
            </thead>
            <tbody>
              {services?.map((s) => (
                <tr
                  key={s.name}
                  className="border-b border-white/5 hover:bg-white/2 transition"
                >
                  <td className="p-4 font-bold text-white flex items-center gap-2">
                    <Server className="w-4 h-4 text-brand-accent shrink-0" />{" "}
                    {s.name}
                  </td>
                  <td className="p-4">
                    <span
                      className={`text-[9px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full ${
                        s.status === "HEALTHY"
                          ? "bg-state-success/15 border border-state-success/30 text-state-success"
                          : s.status === "DEGRADED"
                            ? "bg-state-warning/15 border border-state-warning/30 text-state-warning"
                            : "bg-state-danger/15 border border-state-danger/30 text-state-danger"
                      }`}
                    >
                      {s.status}
                    </span>
                  </td>
                  <td className="p-4 font-mono">
                    <div className="flex items-center gap-2">
                      <span
                        className={
                          s.cpu > 80
                            ? "text-state-danger font-bold"
                            : "text-gray-300"
                        }
                      >
                        {s.cpu}%
                      </span>
                      <div className="w-16 h-1.5 rounded bg-white/10 overflow-hidden">
                        <div
                          className={`h-full ${s.cpu > 80 ? "bg-state-danger" : "bg-brand-accent"}`}
                          style={{ width: `${Math.min(s.cpu, 100)}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="p-4 font-mono text-gray-300">{s.memory} MB</td>
                  <td className="p-4 font-mono text-gray-300">
                    {s.latency_ms} ms
                  </td>
                  <td className="p-4 font-mono text-gray-300">
                    {s.request_rate}/s
                  </td>
                  <td
                    className={`p-4 font-mono font-bold ${s.error_rate > 0 ? "text-state-danger" : "text-state-success"}`}
                  >
                    {(s.error_rate * 100).toFixed(0)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <footer className="text-center text-[10px] text-gray-500 uppercase tracking-widest mt-10">
        Aegis Infrastructure Registry Node
      </footer>
    </div>
  );
}
