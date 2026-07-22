"use client";

import Link from "next/link";
import {
  Shield,
  AlertTriangle,
  Radio,
  Activity,
  ArrowRight,
} from "lucide-react";
import { useAuthStore } from "@/store/authStore";

export default function LandingPage() {
  const { isAuthenticated, user } = useAuthStore();

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[hsl(224,60%,12%)] to-[hsl(224,71%,4%)] flex flex-col justify-between">
      {/* 1. Header Layout */}
      <header className="px-6 py-4 flex items-center justify-between border-b border-white/5 bg-black/20 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <Shield className="w-8 h-8 text-brand-primary" />
          <span className="font-bold tracking-wider text-xl uppercase bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
            Aegis OS
          </span>
        </div>
        <div>
          {isAuthenticated ? (
            <Link
              href="/dashboard"
              className="text-xs uppercase tracking-wider font-semibold border border-white/10 hover:border-brand-primary/50 py-2 px-4 rounded transition bg-white/5"
            >
              Dashboard ({user?.name})
            </Link>
          ) : (
            <Link
              href="/auth/login"
              className="text-xs uppercase tracking-wider font-semibold bg-brand-primary hover:bg-brand-primary/80 py-2.5 px-5 rounded transition"
            >
              Portal Login
            </Link>
          )}
        </div>
      </header>

      {/* 2. Main Hero Panel */}
      <main className="max-w-4xl mx-auto px-6 py-16 text-center space-y-12">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-state-warning/10 border border-state-warning/30 text-xs text-state-warning font-semibold tracking-wide uppercase">
            <AlertTriangle className="w-4 h-4" /> [!] Live Threat Monitoring
            Active
          </div>
          <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight leading-tight">
            National Cognitive Safety <br />
            <span className="bg-gradient-to-r from-brand-primary via-brand-accent to-state-success bg-clip-text text-transparent">
              Shield & Threat Analyzer
            </span>
          </h1>
          <p className="text-gray-400 max-w-xl mx-auto text-sm md:text-base leading-relaxed">
            Real-time biometric, voice clone, deepfake verification suite, and
            immediate financial emergency intervention shield for Indian
            citizens.
          </p>
        </div>

        {/* Action Ingress Gateways */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
          <div className="glass-panel p-6 rounded-xl border-white/10 hover:border-brand-primary/40 transition duration-300 space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded bg-brand-primary/10">
                <Radio className="w-6 h-6 text-brand-primary animate-pulse" />
              </div>
              <h3 className="text-lg font-bold">Scam Verification Suite</h3>
            </div>
            <p className="text-xs text-gray-400 leading-normal">
              Analyze audio calls, suspicious document links, and fake
              currencies dynamically against active state classification
              algorithms.
            </p>
            <Link
              href={isAuthenticated ? "/scam-detect" : "/auth/login"}
              className="inline-flex items-center gap-1.5 text-xs text-brand-accent font-semibold hover:underline"
            >
              Verify Target Media <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="glass-panel p-6 rounded-xl border-white/10 hover:border-state-danger/40 transition duration-300 space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded bg-state-danger/10">
                <Activity className="w-6 h-6 text-state-danger" />
              </div>
              <h3 className="text-lg font-bold">Emergency Balance Lock</h3>
            </div>
            <p className="text-xs text-gray-400 leading-normal">
              Are you currently being pressured to transfer funds? Instantly
              deploy temporary locks to protect your bank balances.
            </p>
            <Link
              href={isAuthenticated ? "/emergency" : "/auth/login"}
              className="inline-flex items-center gap-1.5 text-xs text-state-danger font-semibold hover:underline"
            >
              Activate Shield <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </main>

      {/* 3. Footer */}
      <footer className="px-6 py-6 border-t border-white/5 bg-black/40 text-center text-[10px] text-gray-500 tracking-widest uppercase">
        © 2026 National AI Command Center. All Rights Reserved. AA Compliance
        Core.
      </footer>
    </div>
  );
}
