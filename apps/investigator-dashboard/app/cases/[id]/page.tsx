"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { api } from "@/lib/api";
import { ArrowLeft, CheckCircle2, Calendar } from "lucide-react";
import Link from "next/link";
import { demoCase, DemoCase } from "@/lib/demoData";
import dynamic from "next/dynamic";
import { useState } from "react";

// Lazy load interactive visual subcomponents to avoid SSR conflicts
const GraphExplorer = dynamic(() => import("@/components/graph-explorer"), {
  ssr: false,
});
const EvidenceViewer = dynamic(() => import("@/components/evidence-viewer"), {
  ssr: false,
});
const AIChat = dynamic(() => import("@/components/ai-chat"), { ssr: false });

export default function InvestigatorWorkspacePage() {
  const params = useParams();
  const caseId = params.id as string;
  const [selectedNode, setSelectedNode] = useState<string | null>(null);

  // Fetch full details
  const { data: caseDetails, isLoading } = useQuery<DemoCase>({
    queryKey: ["investigation-details", caseId],
    queryFn: async () => {
      try {
        const res = await api.get(`/cases/${caseId}`);
        return res.data;
      } catch {
        // Fallback demo data
        return demoCase;
      }
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[hsl(224,71%,4%)] flex items-center justify-center text-xs text-gray-500 animate-pulse">
        Initializing workspace pipeline...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[hsl(224,71%,4%)] flex flex-col justify-between overflow-x-hidden">
      {/* 1. Header Navigation */}
      <header className="px-6 py-4 border-b border-white/5 bg-black/40 backdrop-blur-md flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            href="/cases"
            className="p-2 rounded hover:bg-white/5 text-gray-400 hover:text-white transition"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="space-y-0.5">
            <div className="text-[10px] text-gray-400 uppercase tracking-widest">
              Case Ingress
            </div>
            <h1 className="text-sm font-bold font-mono text-brand-accent">
              #{caseId}
            </h1>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full bg-state-danger/15 border border-state-danger/30 text-state-danger">
            SEVERITY: {((caseDetails?.severity_score ?? 0) * 100).toFixed(0)}%
          </span>
          <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full bg-state-warning/15 border border-state-warning/30 text-state-warning">
            {caseDetails?.status}
          </span>
        </div>
      </header>

      {/* 2. Operations Work Surface Grid Layout */}
      <main className="flex-1 w-full grid grid-cols-1 lg:grid-cols-4 gap-6 p-6 h-[calc(100vh-140px)]">
        {/* Left Column - Timeline Explorer (1/4 Width) */}
        <div className="glass-panel p-5 rounded-xl border-white/10 flex flex-col overflow-y-auto space-y-6 h-full">
          <div className="flex items-center justify-between border-b border-white/5 pb-3">
            <h3 className="text-sm font-bold flex items-center gap-2">
              <Calendar className="w-4 h-4 text-brand-accent" /> Timeline
              Explorer
            </h3>
          </div>
          <div className="relative border-l border-white/10 pl-6 ml-3 space-y-6 flex-1 text-xs">
            {caseDetails?.timeline?.map((step, i) => (
              <div key={i} className="relative">
                <span className="absolute -left-[31px] top-0 p-1 bg-[hsl(224,71%,4%)] rounded-full border border-brand-accent">
                  <CheckCircle2 className="w-3.5 h-3.5 text-brand-accent" />
                </span>
                <div className="space-y-0.5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white">
                      {step.step}
                    </span>
                    <span className="text-[10px] text-gray-500 font-mono">
                      {step.time}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-400 leading-normal">
                    {step.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Center Section - D3 Graph + Evidence Viewer (2/4 Width) */}
        <div className="lg:col-span-2 flex flex-col gap-6 h-full">
          {/* Top Cytoscape Graph Canvas */}
          <div className="flex-1 min-h-[300px] glass-panel rounded-xl border-white/10 overflow-hidden relative">
            <div className="absolute top-4 left-4 z-10 bg-black/60 backdrop-blur border border-white/5 py-1.5 px-3 rounded text-[10px] uppercase font-bold tracking-wider">
              National Intelligence Graph
            </div>
            <GraphExplorer
              graphData={caseDetails?.graph}
              onSelectNode={setSelectedNode}
            />
          </div>

          {/* Bottom Evidence Workspace */}
          <div className="h-2/5 glass-panel p-5 rounded-xl border-white/10 overflow-y-auto">
            <EvidenceViewer evidenceList={caseDetails?.evidence} />
          </div>
        </div>

        {/* Right Column - Cognitive AI Assistant (1/4 Width) */}
        <div className="glass-panel rounded-xl border-white/10 h-full overflow-hidden flex flex-col">
          <AIChat selectedNode={selectedNode} caseId={caseId} />
        </div>
      </main>

      {/* 3. Footer Status Ticker */}
      <footer className="px-6 py-3 border-t border-white/5 bg-black/20 text-center text-[9px] text-gray-500 uppercase tracking-widest">
        Aegis Command Console Dwarka-Delhi Terminal • Secure node connection
        active
      </footer>
    </div>
  );
}
