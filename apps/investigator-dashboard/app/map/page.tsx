"use client";

import { Shield, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function GeospatialMapPage() {
  return (
    <div className="min-h-screen bg-[hsl(224,71%,4%)] p-6 md:p-10 flex flex-col justify-between">
      <div className="max-w-4xl mx-auto w-full space-y-8 flex-1">
        {/* Navigation */}
        <div className="flex items-center justify-between">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 text-xs text-gray-400 hover:text-white transition"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Command Console
          </Link>
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-brand-primary" />
            <span className="font-mono text-xs uppercase font-bold text-gray-400">
              Map Terminal
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight">
            Geospatial Fraud Heatmap
          </h1>
          <p className="text-xs text-gray-400">
            Advanced spatial visualizer showing clusters of suspicious IP
            addresses and banking locations.
          </p>
        </div>

        {/* Heatmap overlay */}
        <div className="w-full h-[450px] rounded-xl border border-white/10 relative overflow-hidden bg-black/40">
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-[hsl(224,60%,12%)] to-[hsl(224,71%,4%)]">
            <div className="p-4 rounded-full bg-brand-primary/10 border border-brand-primary/20 mb-4 animate-pulse">
              <Shield className="w-12 h-12 text-brand-primary" />
            </div>
            <h3 className="text-lg font-bold mb-2">
              Live Heatmap Node NCR-Delhi
            </h3>
            <p className="text-xs text-gray-400 max-w-sm leading-relaxed mb-6">
              Dwarka sector clusters map. 12 active spoofed phone numbers linked
              to target SBI balances hold locks.
            </p>

            <div className="flex gap-6 text-xs bg-white/5 p-4 rounded border border-white/5 font-mono">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-state-danger block"></span>
                <span>Delhi NCR (Dwarka Sector-11)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-state-warning block"></span>
                <span>Noida Cluster</span>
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
