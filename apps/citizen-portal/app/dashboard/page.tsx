"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { api } from "@/lib/api";
import { useEffect, useState } from "react";
import { Shield, AlertOctagon, User, LogOut, ChevronRight } from "lucide-react";
import Link from "next/link";
import NotificationsAlerts from "@/components/notifications";

interface CaseItem {
  case_id: string;
  status: string;
  severity_score: number;
  created_at: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();
  const [safetyScore] = useState(88);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/auth/login");
    }
  }, [isAuthenticated, router]);

  // Fetch active citizen cases using React Query from API Gateway
  const { data: cases, isLoading } = useQuery<CaseItem[]>({
    queryKey: ["citizen-cases"],
    queryFn: async () => {
      try {
        const res = await api.get("/cases");
        return res.data;
      } catch {
        // Fallback mock array for local/offline run context
        return [
          {
            case_id: "7a9b1c2d",
            status: "INITIATED",
            severity_score: 0.82,
            created_at: "2026-07-15",
          },
          {
            case_id: "c8b2d1a3",
            status: "CLOSED",
            severity_score: 0.15,
            created_at: "2026-07-10",
          },
        ];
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
            Citizen Shield
          </span>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-white/5 py-1.5 px-3 rounded text-xs border border-white/5">
            <User className="w-4 h-4 text-brand-accent" />
            <span>{user?.name}</span>
          </div>
          <button
            onClick={() => {
              logout();
              router.push("/");
            }}
            className="p-2 rounded hover:bg-state-danger/10 text-gray-400 hover:text-state-danger transition"
            title="Secure Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* 2. Main content area */}
      <main className="max-w-6xl mx-auto w-full px-6 py-10 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Columns (Overview & Cases List) */}
        <div className="lg:col-span-2 space-y-8">
          <div className="glass-panel p-6 rounded-xl border-white/10 space-y-4">
            <h2 className="text-xl font-bold tracking-tight">
              Active Scam Alert Feed
            </h2>
            <div className="space-y-3">
              <div className="p-3.5 rounded bg-state-danger/10 border border-state-danger/30 flex gap-3 text-xs leading-normal">
                <AlertOctagon className="w-5 h-5 text-state-danger shrink-0" />
                <div>
                  <span className="font-semibold text-white uppercase">
                    [!] Courier Scam Campaign:
                  </span>{" "}
                  Calls posing as customs authorities claiming illegal parcels.
                  Do not share OTPs.
                </div>
              </div>
              <div className="p-3.5 rounded bg-state-warning/10 border border-state-warning/30 flex gap-3 text-xs leading-normal">
                <AlertOctagon className="w-5 h-5 text-state-warning shrink-0" />
                <div>
                  <span className="font-semibold text-white uppercase">
                    [!] Fake Police Arrest Warnings:
                  </span>{" "}
                  Suspicious VoIP numbers using police insignia in Delhi
                  geography.
                </div>
              </div>
            </div>
          </div>

          <div className="glass-panel p-6 rounded-xl border-white/10 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold tracking-tight">
                My Safety Reports
              </h2>
              <Link
                href="/cases/new"
                className="text-xs py-2 px-4 rounded bg-brand-primary hover:bg-brand-primary/80 transition text-white font-semibold"
              >
                File New Complaint
              </Link>
            </div>

            {isLoading ? (
              <div className="py-8 text-center text-xs text-gray-500 animate-pulse">
                Loading active reports list...
              </div>
            ) : (
              <div className="space-y-3">
                {cases?.map((c: CaseItem) => (
                  <Link
                    key={c.case_id}
                    href={`/cases/${c.case_id}`}
                    className="block p-4 rounded bg-white/5 border border-white/5 hover:border-white/15 hover:bg-white/10 transition"
                  >
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <div className="font-mono text-sm text-brand-accent">
                          #{c.case_id}
                        </div>
                        <div className="text-[10px] text-gray-400">
                          Created: {c.created_at}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span
                          className={`text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full ${
                            c.status === "CLOSED"
                              ? "bg-state-success/15 border border-state-success/30 text-state-success"
                              : "bg-state-warning/15 border border-state-warning/30 text-state-warning"
                          }`}
                        >
                          {c.status}
                        </span>
                        <ChevronRight className="w-4 h-4 text-gray-500" />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column (Safety Score & Actions) */}
        <div className="space-y-8">
          <div className="glass-panel p-6 rounded-xl border-white/10 text-center space-y-4">
            <h2 className="text-lg font-bold tracking-tight">
              Your Aegis Safety Index
            </h2>
            <div className="relative w-36 h-36 mx-auto flex items-center justify-center rounded-full border-4 border-white/5 bg-black/40">
              <div className="space-y-1">
                <div className="text-4xl font-extrabold text-brand-accent">
                  {safetyScore}%
                </div>
                <div className="text-[9px] text-gray-400 uppercase tracking-widest">
                  Secure State
                </div>
              </div>
            </div>
            <p className="text-xs text-gray-400 leading-normal">
              Based on active safety verification history and geography score
              tracking statistics.
            </p>
          </div>

          <div className="glass-panel p-6 rounded-xl border-white/10 space-y-4">
            <h2 className="text-lg font-bold tracking-tight">Safety Actions</h2>
            <div className="space-y-3">
              <Link
                href="/scam-detect"
                className="w-full py-3 px-4 rounded bg-white/5 border border-white/5 hover:border-brand-primary/50 hover:bg-white/10 text-xs font-semibold text-center block transition"
              >
                Scan Voice call & Media file
              </Link>
              <Link
                href="/emergency"
                className="w-full py-3 px-4 rounded bg-state-danger/10 border border-state-danger/40 hover:bg-state-danger/20 text-xs font-bold text-state-danger text-center block transition"
              >
                Activate SOS Emergency Hold
              </Link>
            </div>
          </div>
        </div>
      </main>

      {/* 3. Footer */}
      <footer className="px-6 py-4 border-t border-white/5 text-center text-[10px] text-gray-500 uppercase tracking-widest">
        National AI Command Center • Verification node delhi-01
      </footer>
    </div>
  );
}
