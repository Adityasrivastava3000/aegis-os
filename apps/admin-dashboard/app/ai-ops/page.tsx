"use client";

import { useState } from "react";
import { initialModels, ModelTelemetry } from "@/lib/adminDemo";
import { Shield, ArrowLeft, RefreshCw, BrainCircuit } from "lucide-react";
import Link from "next/link";

export default function AIOperationsPage() {
  const [models, setModels] = useState<ModelTelemetry[]>(initialModels);
  const [loading, setLoading] = useState<string | null>(null);

  const handleRollback = (modelName: string) => {
    setLoading(modelName);
    setTimeout(() => {
      setModels((prev) =>
        prev.map((m) => {
          if (m.name === modelName) {
            // Rollback to safe fallback version e.g. v1.3
            const rolledVersion = m.version === "v1.4" ? "v1.3" : "v1.0";
            return {
              ...m,
              version: rolledVersion,
              accuracy: m.accuracy - 0.01, // slight drop in accuracy on safe rollbacks
              latency_ms: m.latency_ms - 10, // faster safe execution
            };
          }
          return m;
        }),
      );
      setLoading(null);
      alert(`Model ${modelName} rolled back successfully.`);
    }, 1500);
  };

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
              AI Ops Terminal
            </span>
          </div>
        </div>

        {/* Title */}
        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight">
            AI Inference & Ops Console
          </h1>
          <p className="text-xs text-gray-400">
            Monitor Triton/ONNX model parameters, GPU utilization, active queue
            bottlenecks, and hot rollbacks.
          </p>
        </div>

        {/* Models list grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {models.map((m) => (
            <div
              key={m.name}
              className="glass-panel p-5 rounded-xl border-white/10 space-y-4 text-xs"
            >
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <h3 className="font-bold text-white text-sm flex items-center gap-1.5">
                    <BrainCircuit className="w-4 h-4 text-brand-accent shrink-0" />{" "}
                    {m.name}
                  </h3>
                  <span className="text-[10px] text-gray-400 font-mono">
                    Active weight version: {m.version}
                  </span>
                </div>
                <span className="text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-state-success/15 border border-state-success/30 text-state-success">
                  {m.status}
                </span>
              </div>

              {/* Telemetry charts list */}
              <div className="space-y-2.5 border-t border-white/5 pt-3">
                <div className="flex items-center justify-between font-mono text-[10px]">
                  <span className="text-gray-400">Inference accuracy:</span>
                  <span className="text-white font-bold">
                    {(m.accuracy * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="flex items-center justify-between font-mono text-[10px]">
                  <span className="text-gray-400">Median Latency:</span>
                  <span className="text-brand-accent font-bold">
                    {m.latency_ms} ms
                  </span>
                </div>
                <div className="flex items-center justify-between font-mono text-[10px]">
                  <span className="text-gray-400">GPU Utilization:</span>
                  <span className="text-white font-bold">
                    {m.gpu_utilization}%
                  </span>
                </div>
                <div className="flex items-center justify-between font-mono text-[10px]">
                  <span className="text-gray-400">Queue Backlog:</span>
                  <span className="text-gray-300 font-bold">
                    {m.inference_queue} requests
                  </span>
                </div>
              </div>

              {/* Actions panel */}
              <div className="border-t border-white/5 pt-3">
                <button
                  onClick={() => handleRollback(m.name)}
                  disabled={loading === m.name}
                  className="w-full py-2 rounded bg-white/5 border border-white/10 hover:border-state-warning/50 hover:bg-white/10 transition text-[11px] font-bold text-white flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${loading === m.name ? "animate-spin" : ""}`}
                  />
                  {loading === m.name
                    ? "Executing Rollback..."
                    : "Rollback to Safe Tag"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <footer className="text-center text-[10px] text-gray-500 uppercase tracking-widest mt-10">
        Aegis AI Operations Command
      </footer>
    </div>
  );
}
