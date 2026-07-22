"use client";

import { useState } from "react";
import { Shield, FileText, Play, Eye } from "lucide-react";

interface EvidenceItem {
  id: string;
  file_name: string;
  file_type: string;
  hash: string;
  verification_status: string;
  ocr_text?: string;
  deepfake_score?: number;
  ai_summary?: string;
}

interface EvidenceViewerProps {
  evidenceList?: EvidenceItem[];
}

export default function EvidenceViewer({ evidenceList }: EvidenceViewerProps) {
  const [selectedEv, setSelectedEv] = useState<EvidenceItem | null>(null);

  return (
    <div className="space-y-4 h-full flex flex-col justify-between">
      <div className="border-b border-white/5 pb-2">
        <h3 className="text-sm font-bold flex items-center gap-2">
          <Shield className="w-4 h-4 text-brand-accent" /> Secure Evidence Locker
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1 overflow-y-auto min-h-0 text-xs">
        
        {/* Left column list of evidence */}
        <div className="space-y-2.5 overflow-y-auto pr-2">
          {evidenceList?.map((ev) => (
            <div
              key={ev.id}
              onClick={() => setSelectedEv(ev)}
              className={`p-3 rounded border cursor-pointer transition flex items-center justify-between ${
                selectedEv?.id === ev.id
                  ? "bg-brand-primary/10 border-brand-primary"
                  : "bg-white/5 border-white/5 hover:border-white/10"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <FileText className="w-4 h-4 text-brand-accent" />
                <div className="space-y-0.5">
                  <div className="font-semibold text-white truncate max-w-[150px]">{ev.file_name}</div>
                  <div className="text-[9px] text-mono text-gray-500 truncate max-w-[150px]">
                    SHA-256: {ev.hash.substring(0, 12)}...
                  </div>
                </div>
              </div>
              <span
                className={`text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full ${
                  ev.verification_status.includes("FORGED") || ev.verification_status.includes("SYNTHETIC")
                    ? "bg-state-danger/15 border border-state-danger/30 text-state-danger"
                    : "bg-state-success/15 border border-state-success/30 text-state-success"
                }`}
              >
                {ev.verification_status}
              </span>
            </div>
          ))}
        </div>

        {/* Right column details for active selection */}
        <div className="bg-white/2 border border-white/5 rounded-lg p-4 flex flex-col justify-between overflow-y-auto">
          {selectedEv ? (
            <div className="space-y-4">
              <div className="space-y-1">
                <div className="font-bold text-white text-xs">{selectedEv.file_name}</div>
                <div className="text-[10px] text-gray-400 font-mono">Hash: {selectedEv.hash}</div>
              </div>

              {selectedEv.file_type === "AUDIO" && (
                <div className="p-3 rounded bg-black/40 border border-white/5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-full bg-brand-primary/15 text-brand-primary">
                      <Play className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-[11px]">call_voip_intercept.wav</span>
                  </div>
                  <span className="text-[10px] text-gray-500">0:14s</span>
                </div>
              )}

              {selectedEv.ocr_text && (
                <div className="p-3 rounded bg-black/40 border border-white/5 space-y-1.5">
                  <div className="text-[9px] uppercase font-semibold text-brand-accent">OCR Text Result</div>
                  <p className="text-[11px] text-gray-300 leading-normal font-mono">{selectedEv.ocr_text}</p>
                </div>
              )}

              <div className="p-3 rounded bg-black/40 border border-white/5 space-y-1">
                <div className="text-[9px] uppercase font-semibold text-brand-accent">AI Summary Model Analysis</div>
                <p className="text-[11px] text-gray-400 leading-normal">{selectedEv.ai_summary}</p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-10 text-gray-500 gap-2">
              <Eye className="w-8 h-8 text-gray-600 animate-pulse" />
              <span>Select evidence item to preview</span>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
