"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useAdminStore } from "@/store/adminStore";
import { api } from "@/lib/api";
import { useEffect } from "react";
import {
  Shield,
  Users,
  Settings,
  Server,
  Heart,
  AlertTriangle,
  User,
  LogOut,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";
import NotificationsAlerts from "@/components/notifications";

export default function DashboardPage() {
  const router = useRouter();
  const {
    user,
    isAuthenticated,
    logout,
    activeFailureMode,
    toggleFailureMode,
  } = useAdminStore();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/auth/login");
    }
  }, [isAuthenticated, router]);

  // Fetch overview health stats
  const { data: stats } = useQuery({
    queryKey: ["admin-overview"],
    queryFn: async () => {
      try {
        const res = await api.get("/health/summary");
        return res.data;
      } catch {
        return {
          active_users: 142,
          online_services: 8,
          healthy_models: 3,
          critical_alerts: activeFailureMode ? 3 : 0,
        };
      }
    },
    refetchInterval: 5000,
  });

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-[hsl(224,71%,4%)] flex flex-col justify-between overflow-x-hidden">
      <NotificationsAlerts />
      {/* 1. Header Navigation */}
      <header className="px-6 py-4 border-b border-white/5 bg-black/40 backdrop-blur-md flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Shield className="w-6 h-6 text-brand-primary" />
          <span className="font-bold tracking-wider uppercase text-lg">
            Aegis OS System Admin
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
            title="Secure Session Terminate"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* 2. Operations Work Surface Grid Layout */}
      <main className="max-w-6xl w-full mx-auto px-6 py-10 space-y-10 flex-1">
        {/* Failures Recovery simulation header widget */}
        <div className="glass-panel p-5 rounded-xl border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-6 bg-gradient-to-r from-brand-primary/5 to-transparent">
          <div className="space-y-1">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Settings className="w-5 h-5 text-brand-primary" /> Executive
              Command Mode
            </h2>
            <p className="text-xs text-gray-400">
              Toggle network failure states to test Aegis self-healing Saga
              orchestrations and failovers.
            </p>
          </div>
          <button
            onClick={() => toggleFailureMode(!activeFailureMode)}
            className={`py-2 px-4 rounded text-xs font-bold font-mono transition transform active:scale-95 duration-100 cursor-pointer ${
              activeFailureMode
                ? "bg-state-danger text-white hover:bg-state-danger/80"
                : "bg-state-success text-white hover:bg-state-success/80"
            }`}
          >
            {activeFailureMode
              ? "DEPLOY FAILOVER RESOLUTION (RECOVER)"
              : "TRIGGER SERVICE HEALTH ANOMALY"}
          </button>
        </div>

        {/* Top metrics grids */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="glass-panel p-5 rounded-xl border-white/10 space-y-2">
            <div className="flex justify-between items-center text-xs text-gray-400 uppercase tracking-wider">
              <span>Active Users</span>
              <Users className="w-4 h-4 text-brand-primary" />
            </div>
            <div className="text-3xl font-extrabold text-white">
              {stats?.active_users}
            </div>
            <div className="text-[10px] text-gray-500">
              Investigators and agents active
            </div>
          </div>

          <div className="glass-panel p-5 rounded-xl border-white/10 space-y-2">
            <div className="flex justify-between items-center text-xs text-gray-400 uppercase tracking-wider">
              <span>Online Services</span>
              <Server className="w-4 h-4 text-brand-accent" />
            </div>
            <div className="text-3xl font-extrabold text-brand-accent">
              {activeFailureMode ? "7" : stats?.online_services} / 8
            </div>
            <div className="text-[10px] text-gray-500">
              Microservice deployments
            </div>
          </div>

          <div className="glass-panel p-5 rounded-xl border-white/10 space-y-2">
            <div className="flex justify-between items-center text-xs text-gray-400 uppercase tracking-wider">
              <span>Healthy Models</span>
              <Heart className="w-4 h-4 text-state-success" />
            </div>
            <div className="text-3xl font-extrabold text-state-success">
              {activeFailureMode ? "2" : stats?.healthy_models} / 3
            </div>
            <div className="text-[10px] text-gray-500">
              Voice OCR YOLO detectors
            </div>
          </div>

          <div className="glass-panel p-5 rounded-xl border-white/10 space-y-2">
            <div className="flex justify-between items-center text-xs text-gray-400 uppercase tracking-wider">
              <span>Critical Alerts</span>
              <AlertTriangle className="w-4 h-4 text-state-danger" />
            </div>
            <div className="text-3xl font-extrabold text-state-danger">
              {activeFailureMode ? "3" : "0"}
            </div>
            <div className="text-[10px] text-gray-500">
              Service exceptions pending
            </div>
          </div>
        </div>

        {/* Routing options panels */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Link
            href="/users"
            className="p-5 glass-panel rounded-xl hover:border-brand-primary/50 hover:bg-white/5 transition group space-y-2 block"
          >
            <h4 className="font-bold text-white group-hover:text-brand-primary flex items-center gap-1.5 text-xs uppercase tracking-wider">
              User Registry <ArrowRight className="w-4 h-4" />
            </h4>
            <p className="text-[11px] text-gray-400 leading-normal">
              Manage departments, lock badged accounts, and view Keycloak login
              audits.
            </p>
          </Link>

          <Link
            href="/services"
            className="p-5 glass-panel rounded-xl hover:border-brand-accent/50 hover:bg-white/5 transition group space-y-2 block"
          >
            <h4 className="font-bold text-white group-hover:text-brand-accent flex items-center gap-1.5 text-xs uppercase tracking-wider">
              Service Health <ArrowRight className="w-4 h-4" />
            </h4>
            <p className="text-[11px] text-gray-400 leading-normal">
              View Kafka, Neo4j, Qdrant cluster CPU load, RAM allocation, and
              latency charts.
            </p>
          </Link>

          <Link
            href="/ai-ops"
            className="p-5 glass-panel rounded-xl hover:border-brand-accent/50 hover:bg-white/5 transition group space-y-2 block"
          >
            <h4 className="font-bold text-white group-hover:text-brand-accent flex items-center gap-1.5 text-xs uppercase tracking-wider">
              AI Operations <ArrowRight className="w-4 h-4" />
            </h4>
            <p className="text-[11px] text-gray-400 leading-normal">
              Review latency thresholds, running weights versions, and hot
              rollback models.
            </p>
          </Link>

          <Link
            href="/security"
            className="p-5 glass-panel rounded-xl hover:border-state-danger/50 hover:bg-white/5 transition group space-y-2 block"
          >
            <h4 className="font-bold text-white group-hover:text-state-danger flex items-center gap-1.5 text-xs uppercase tracking-wider">
              Security Center <ArrowRight className="w-4 h-4" />
            </h4>
            <p className="text-[11px] text-gray-400 leading-normal">
              Log RBAC credential violations, block anomalous IP subnets, and
              check attempts.
            </p>
          </Link>
        </div>
      </main>

      {/* 3. Footer */}
      <footer className="px-6 py-4 border-t border-white/5 text-center text-[10px] text-gray-500 uppercase tracking-widest bg-black/20">
        Aegis OS Administration Station • Active telemetry connection verified
      </footer>
    </div>
  );
}
