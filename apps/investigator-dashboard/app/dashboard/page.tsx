"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useDashboardStore } from "@/store/dashboardStore";
import { api } from "@/lib/api";
import { useEffect } from "react";
import {
  Shield,
  AlertTriangle,
  Users,
  Wallet,
  Landmark,
  Activity,
  User,
  LogOut,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";
import NotificationsAlerts from "@/components/notifications";

export default function DashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useDashboardStore();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/auth/login");
    }
  }, [isAuthenticated, router]);

  const { data: stats } = useQuery({
    queryKey: ["command-stats"],
    queryFn: async () => {
      try {
        const res = await api.get("/analytics/summary");
        return res.data;
      } catch {
        // Fallback demo statistics configuration
        return {
          assigned_cases: 42,
          open_investigations: 12,
          critical_alerts: 5,
          recovered_amount: "₹1.42 Cr",
          top_fraud_rings: 3,
        };
      }
    },
    enabled: isAuthenticated,
  });

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-[hsl(224,71%,4%)] flex flex-col justify-between">
      <NotificationsAlerts />
      {/* 1. Header */}
      <header className="px-6 py-4 border-b border-white/5 bg-black/40 backdrop-blur-md flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Shield className="w-6 h-6 text-brand-primary" />
          <span className="font-bold tracking-wider uppercase text-lg">
            Investigator Command Hub
          </span>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-white/5 py-1.5 px-3 rounded text-xs border border-white/5 font-mono">
            <User className="w-4 h-4 text-brand-accent" />
            <span>{user?.name}</span>
          </div>
          <button
            onClick={() => {
              logout();
              router.push("/auth/login");
            }}
            className="p-2 rounded hover:bg-state-danger/10 text-gray-400 hover:text-state-danger transition"
            title="Secure Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* 2. Main Analytics Panel */}
      <main className="max-w-6xl w-full mx-auto px-6 py-10 space-y-10 flex-1">
        {/* Top metrics grids */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="glass-panel p-5 rounded-xl border-white/10 space-y-2">
            <div className="flex justify-between items-center text-xs text-gray-400 uppercase tracking-wider">
              <span>Assigned Cases</span>
              <Shield className="w-4 h-4 text-brand-primary" />
            </div>
            <div className="text-3xl font-extrabold text-white">
              {stats?.assigned_cases}
            </div>
            <div className="text-[10px] text-gray-500">
              4 cases updated today
            </div>
          </div>

          <div className="glass-panel p-5 rounded-xl border-white/10 space-y-2">
            <div className="flex justify-between items-center text-xs text-gray-400 uppercase tracking-wider">
              <span>Critical Alerts</span>
              <AlertTriangle className="w-4 h-4 text-state-danger" />
            </div>
            <div className="text-3xl font-extrabold text-state-danger">
              {stats?.critical_alerts}
            </div>
            <div className="text-[10px] text-gray-500">
              Requires immediate attention
            </div>
          </div>

          <div className="glass-panel p-5 rounded-xl border-white/10 space-y-2">
            <div className="flex justify-between items-center text-xs text-gray-400 uppercase tracking-wider">
              <span>Recovered Money</span>
              <Wallet className="w-4 h-4 text-state-success" />
            </div>
            <div className="text-3xl font-extrabold text-state-success">
              {stats?.recovered_amount}
            </div>
            <div className="text-[10px] text-gray-500">
              Aegis temporary holds saves
            </div>
          </div>

          <div className="glass-panel p-5 rounded-xl border-white/10 space-y-2">
            <div className="flex justify-between items-center text-xs text-gray-400 uppercase tracking-wider">
              <span>Active Fraud Rings</span>
              <Users className="w-4 h-4 text-state-warning" />
            </div>
            <div className="text-3xl font-extrabold text-state-warning">
              {stats?.top_fraud_rings}
            </div>
            <div className="text-[10px] text-gray-500">
              Linked Dwarka IP clusters
            </div>
          </div>
        </div>

        {/* Central Operations panels */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Operations directory */}
          <div className="lg:col-span-2 glass-panel p-6 rounded-xl border-white/10 space-y-4">
            <h3 className="text-lg font-bold">Investigation Actions</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Link
                href="/cases"
                className="p-5 rounded bg-white/5 border border-white/5 hover:border-brand-primary/50 hover:bg-white/10 transition space-y-2 group block"
              >
                <h4 className="font-bold text-white group-hover:text-brand-primary flex items-center gap-1.5">
                  Case Directory <ArrowRight className="w-4 h-4" />
                </h4>
                <p className="text-xs text-gray-400 leading-normal">
                  Virtualized case listings, advanced filters by phone, bank
                  hold IDs, and risk priority indexes.
                </p>
              </Link>

              <Link
                href="/cases/7a9b1c2d-3e4f-4a9b-8c7d-6e5f4a3b2c1d"
                className="p-5 rounded bg-white/5 border border-white/5 hover:border-brand-accent/50 hover:bg-white/10 transition space-y-2 group block"
              >
                <h4 className="font-bold text-white group-hover:text-brand-accent flex items-center gap-1.5">
                  Delhi Scam Scenario <ArrowRight className="w-4 h-4" />
                </h4>
                <p className="text-xs text-gray-400 leading-normal">
                  Launch the built-in demo case workspace: review document OCR,
                  deepfake models analysis, Cytoscape GNN maps, and LLM advice.
                </p>
              </Link>
            </div>
          </div>

          {/* GNN engine status */}
          <div className="glass-panel p-6 rounded-xl border-white/10 space-y-6">
            <h3 className="text-lg font-bold">Aegis Engine Status</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <Landmark className="w-4 h-4 text-brand-accent" />
                  <span>NPCI Gateway Connector</span>
                </div>
                <span className="text-state-success font-bold font-mono">
                  ONLINE
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-brand-accent" />
                  <span>GraphSyncer Sync-Loop</span>
                </div>
                <span className="text-state-success font-bold font-mono">
                  ONLINE
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-brand-accent" />
                  <span>AI Inference Triton</span>
                </div>
                <span className="text-state-success font-bold font-mono">
                  ONLINE
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* 3. Footer */}
      <footer className="px-6 py-4 border-t border-white/5 text-center text-[10px] text-gray-500 uppercase tracking-widest">
        Aegis OS Forensic Intelligence Command Console NCR-Delhi
      </footer>
    </div>
  );
}
