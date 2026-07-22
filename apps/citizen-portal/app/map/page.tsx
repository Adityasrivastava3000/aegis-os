"use client";

import { Shield, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function MapPage() {
  return (
    <div className="min-h-screen bg-[hsl(224,71%,4%)] p-6 md:p-10 flex flex-col justify-between">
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
              Geo Node
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight">
            Geographical Fraud Heatmap
          </h1>
          <p className="text-xs text-gray-400">
            Real-time geospatial plotting representing high density threat
            vectors in your local area.
          </p>
        </div>

        {/* Map Layout Panel */}
        <div className="w-full h-96 rounded-xl overflow-hidden border border-white/10 relative bg-black/40">
          {/* Mock Geospatial visual overlays if access tokens are unconfigured */}
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-[hsl(224,60%,12%)] to-[hsl(224,71%,4%)]">
            <div className="p-4 rounded-full bg-brand-primary/10 border border-brand-primary/20 mb-4 animate-pulse">
              <Shield className="w-12 h-12 text-brand-primary" />
            </div>
            <h3 className="text-lg font-bold mb-2">
              Live Heatmap Node NCR-Delhi
            </h3>
            <p className="text-xs text-gray-400 max-w-sm leading-relaxed mb-6">
              Visualizing Delhi NCR regions (Sector-62, Dwarka, Noida) holding
              elevated mule registrations and VoIP spoofing alerts.
            </p>

            {/* Legend indicators */}
            <div className="flex gap-6 text-xs bg-white/5 p-4 rounded border border-white/5">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-state-danger block"></span>
                <span>Critical Threat Area</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-state-warning block"></span>
                <span>Elevated Activity</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-state-success block"></span>
                <span>Safe Zone</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <footer className="text-center text-[10px] text-gray-500 uppercase tracking-widest mt-10">
        Aegis Geospatial Tracking Station
      </footer>
    </div>
  );
}
