"use client";

import { useState } from "react";
import {
  Shield,
  ArrowLeft,
  Check,
  X,
  ShieldAlert,
  FolderOpen,
} from "lucide-react";
import Link from "next/link";

interface FreezeRequest {
  id: string;
  case_id: string;
  account_number: string;
  risk_score: number;
  reason: string;
  amount: number;
  status: "PENDING" | "APPROVED" | "DECLINED";
}

export default function FreezeRequestsPage() {
  const [requests, setRequests] = useState<FreezeRequest[]>([
    {
      id: "req-991",
      case_id: "7a9b1c2d",
      account_number: "3029485761",
      risk_score: 0.95,
      reason:
        "Synthetic call matched suspect phone, GNN linked Dwarka IP subnet.",
      amount: 142000,
      status: "PENDING",
    },
    {
      id: "req-992",
      case_id: "c8b2d1a3",
      account_number: "1092837465",
      risk_score: 0.88,
      reason: "OCR document verification confirms counterfeit insignia seal.",
      amount: 80000,
      status: "PENDING",
    },
  ]);

  const handleAction = (requestId: string, approve: boolean) => {
    setRequests((prev) =>
      prev.map((r) => {
        if (r.id === requestId) {
          const status: "APPROVED" | "DECLINED" = approve
            ? "APPROVED"
            : "DECLINED";
          return { ...r, status: status };
        }
        return r;
      }),
    );
    alert(
      `Dispatched NPCI balance hold transition command. Status: ${approve ? "APPROVED" : "DECLINED"}`,
    );
  };

  return (
    <div className="min-h-screen bg-[hsl(224,71%,4%)] p-6 md:p-10 flex flex-col justify-between overflow-x-hidden">
      <div className="max-w-4xl mx-auto w-full space-y-8 flex-1">
        {/* Navigation */}
        <div className="flex items-center justify-between">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 text-xs text-gray-400 hover:text-white transition"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </Link>
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-brand-primary" />
            <span className="font-mono text-xs uppercase font-bold text-gray-400">
              Intervention Node
            </span>
          </div>
        </div>

        {/* Title */}
        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight">
            Emergency Balance Hold Approvals
          </h1>
          <p className="text-xs text-gray-400">
            Review and execute balance lock commands routed by National Command
            police officers and Aegis automation Saga systems.
          </p>
        </div>

        {/* Freeze Request Queue */}
        <div className="space-y-4">
          {requests.map((r) => (
            <div
              key={r.id}
              className={`glass-panel p-5 rounded-xl border-white/10 text-xs flex flex-col md:flex-row md:items-center justify-between gap-6 transition ${
                r.status === "PENDING"
                  ? "border-state-danger/30 bg-state-danger/5"
                  : ""
              }`}
            >
              <div className="space-y-3 flex-1">
                <div className="flex items-center gap-2.5">
                  <ShieldAlert
                    className={`w-5 h-5 ${r.status === "PENDING" ? "text-state-danger animate-pulse" : "text-gray-400"}`}
                  />
                  <div className="space-y-0.5">
                    <h3 className="font-bold text-white text-sm">
                      Account: #{r.account_number}
                    </h3>
                    <div className="text-[10px] text-gray-400 font-mono">
                      Request ID: {r.id} • Case File Link: #{r.case_id}
                    </div>
                  </div>
                </div>

                <p className="text-[11px] text-gray-300 leading-normal bg-black/40 p-3 rounded border border-white/5 font-mono">
                  {r.reason}
                </p>

                <div className="flex items-center gap-6 font-mono text-[10px] text-gray-400">
                  <span>
                    Balance Target:{" "}
                    <strong className="text-white">
                      ₹{r.amount.toLocaleString()}
                    </strong>
                  </span>
                  <span>
                    GNN Risk:{" "}
                    <strong className="text-state-danger">
                      {(r.risk_score * 100).toFixed(0)}%
                    </strong>
                  </span>
                  <span>
                    Hold status:{" "}
                    <strong className="text-brand-accent">{r.status}</strong>
                  </span>
                </div>
              </div>

              {r.status === "PENDING" && (
                <div className="flex md:flex-col gap-2">
                  <button
                    onClick={() => handleAction(r.id, true)}
                    className="py-2 px-4 rounded bg-state-success text-white text-[11px] font-bold hover:bg-state-success/80 transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" /> APPROVE LOCK
                  </button>
                  <button
                    onClick={() => handleAction(r.id, false)}
                    className="py-2 px-4 rounded bg-state-danger text-white text-[11px] font-bold hover:bg-state-danger/80 transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" /> REJECT
                  </button>
                </div>
              )}
            </div>
          ))}

          {requests.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-gray-500 gap-2 border border-dashed border-white/10 rounded-xl">
              <FolderOpen className="w-8 h-8 text-gray-600 animate-pulse" />
              <span>Intervention queue clean. No pending hold requests.</span>
            </div>
          )}
        </div>
      </div>

      <footer className="text-center text-[10px] text-gray-500 uppercase tracking-widest mt-10">
        Aegis Hold Approvals Node
      </footer>
    </div>
  );
}
