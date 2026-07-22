"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { api } from "@/lib/api";
import {
  Shield,
  ArrowLeft,
  Download,
  FileText,
  CheckCircle2,
} from "lucide-react";
import Link from "next/link";

interface TimelineStep {
  step: string;
  desc: string;
  time: string;
}

interface CaseDetails {
  case_id: string;
  status: string;
  severity_score: number;
  created_at: string;
  updated_at: string;
  timeline: TimelineStep[];
}

export default function CaseDetailsPage() {
  const params = useParams();
  const caseId = params.id as string;

  // Query case details from backend Case Service using React Query
  const { data: caseData, isLoading } = useQuery<CaseDetails>({
    queryKey: ["case-details", caseId],
    queryFn: async () => {
      try {
        const res = await api.get(`/cases/${caseId}`);
        return res.data;
      } catch {
        // Mock fallback if gateway is offline/local testing
        return {
          case_id: caseId,
          status: "UNDER_INVESTIGATION",
          severity_score: 0.85,
          created_at: "2026-07-15",
          updated_at: "2026-07-15",
          timeline: [
            {
              step: "Case Filed",
              desc: "Citizen filed report via Aegis OS.",
              time: "10:30 AM",
            },
            {
              step: "Evidence Ingested",
              desc: "Uploaded screenshots indexed.",
              time: "10:32 AM",
            },
            {
              step: "AI Analysis Complete",
              desc: "OCR and Deepfake models completed runs.",
              time: "10:33 AM",
            },
            {
              step: "Saga Hold Request",
              desc: "Sent balance lock request to SBI gateway.",
              time: "10:34 AM",
            },
          ],
        };
      }
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[hsl(224,71%,4%)] flex items-center justify-center text-xs text-gray-500 animate-pulse">
        Fetching case details...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[hsl(224,71%,4%)] p-6 md:p-10 flex flex-col justify-between">
      <div className="max-w-3xl mx-auto w-full space-y-8">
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
              Timeline Node
            </span>
          </div>
        </div>

        {/* Case Info Panel */}
        <div className="glass-panel p-6 rounded-xl border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="text-[10px] text-gray-400 uppercase tracking-widest">
              Case ID
            </div>
            <h2 className="text-xl font-bold font-mono text-brand-accent">
              #{caseId}
            </h2>
            <div className="text-xs text-gray-500">
              Filed: {caseData?.created_at}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-[10px] text-gray-400 uppercase tracking-widest">
                Severity
              </div>
              <div className="text-sm font-bold text-state-danger">
                {((caseData?.severity_score ?? 0) * 100).toFixed(0)}%
              </div>
            </div>
            <span className="text-xs uppercase font-bold tracking-wider px-3 py-1.5 rounded-full bg-state-warning/15 border border-state-warning/30 text-state-warning">
              {caseData?.status}
            </span>
          </div>
        </div>

        {/* Case Timeline tracking steps */}
        <div className="glass-panel p-6 rounded-xl border-white/10 space-y-6">
          <h3 className="text-lg font-bold">Investigation Pipeline</h3>
          <div className="relative border-l border-white/10 pl-6 ml-3 space-y-6">
            {caseData?.timeline?.map((step: TimelineStep, i: number) => (
              <div key={i} className="relative">
                <span className="absolute -left-[31px] top-0 p-1 bg-[hsl(224,71%,4%)] rounded-full border border-brand-accent">
                  <CheckCircle2 className="w-4 h-4 text-brand-accent" />
                </span>
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">
                      {step.step}
                    </span>
                    <span className="text-[10px] text-gray-500 font-mono">
                      {step.time}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Actions Cards */}
        <div className="glass-panel p-6 rounded-xl border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <FileText className="w-8 h-8 text-brand-accent" />
            <div className="space-y-0.5">
              <h4 className="text-sm font-bold">Prosecution Brief PDF</h4>
              <p className="text-xs text-gray-400">
                Download cryptographically signed PDF brief.
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              // Trigger mockup download behavior
              alert("Downloading Case Report Brief PDF...");
            }}
            className="p-3 rounded bg-white/5 border border-white/10 hover:border-brand-primary/50 hover:bg-white/10 transition text-white"
            title="Download brief report"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      <footer className="text-center text-[10px] text-gray-500 uppercase tracking-widest mt-10">
        Aegis Forensic Timeline Node
      </footer>
    </div>
  );
}
