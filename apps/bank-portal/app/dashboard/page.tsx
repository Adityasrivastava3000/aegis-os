"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useBankStore } from "@/store/bankStore";
import { api } from "@/lib/api";
import { useEffect } from "react";
import {
  Shield,
  Landmark,
  AlertTriangle,
  Users,
  Landmark as BankIcon,
  User,
  LogOut,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import Link from "next/link";
import { demoStepsData } from "@/lib/bankDemo";
import NotificationsAlerts from "@/components/notifications";

export default function DashboardPage() {
  const router = useRouter();
  const {
    user,
    isAuthenticated,
    logout,
    activeDemoStep,
    nextDemoStep,
    setDemoStep,
  } = useBankStore();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/auth/login");
    }
  }, [isAuthenticated, router]);

  // Fetch overview stats
  const { data: stats } = useQuery({
    queryKey: ["bank-overview"],
    queryFn: async () => {
      try {
        const res = await api.get("/bank/summary");
        return res.data;
      } catch {
        return {
          attempts: 24,
          blocked_tx: 18,
          recovered: "₹8.4 Lakh",
          pending_freezes: 2,
        };
      }
    },
    enabled: isAuthenticated,
  });

  const activeStepInfo = demoStepsData[activeDemoStep];

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-[hsl(224,71%,4%)] flex flex-col justify-between overflow-x-hidden">
      <NotificationsAlerts />

      {/* 1. Header Navigation */}
      <header className="px-6 py-4 border-b border-white/5 bg-black/40 backdrop-blur-md flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Shield className="w-6 h-6 text-brand-primary" />
          <span className="font-bold tracking-wider uppercase text-lg">
            Aegis Bank Intervention Terminal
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
        {/* Step-by-step Interactive Banking Demo panel */}
        <div className="glass-panel p-6 rounded-xl border-white/10 space-y-6 bg-gradient-to-r from-brand-primary/5 to-transparent">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Landmark className="w-5 h-5 text-brand-primary" /> Interactive
                Banking Intervention Loop
              </h2>
              <p className="text-xs text-gray-400">
                Step through the automated fraud hold simulation matching NPCI
                locks with investigator requests.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setDemoStep(0)}
                className="py-1.5 px-3 rounded bg-white/5 border border-white/10 text-[10px] uppercase font-bold hover:bg-white/10 transition cursor-pointer"
              >
                Reset Loop
              </button>
              {activeDemoStep < 6 && (
                <button
                  onClick={nextDemoStep}
                  className="py-1.5 px-4 rounded bg-brand-primary text-white text-[10px] uppercase font-bold hover:bg-brand-primary/80 transition transform active:scale-95 duration-100 flex items-center gap-1 cursor-pointer"
                >
                  Advance Step <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Stepper display */}
          <div className="grid grid-cols-1 md:grid-cols-7 gap-3 text-center text-[10px] font-mono font-bold">
            {demoStepsData.map((d, idx) => (
              <div
                key={idx}
                className={`p-2.5 rounded border transition ${
                  activeDemoStep === idx
                    ? "bg-brand-primary/20 border-brand-primary text-white"
                    : activeDemoStep > idx
                      ? "bg-state-success/10 border-state-success/30 text-state-success"
                      : "bg-white/2 border-white/5 text-gray-500"
                }`}
              >
                Step {idx}: {d.title}
              </div>
            ))}
          </div>

          {/* Active step details card */}
          <div className="p-4 rounded-lg bg-black/40 border border-white/5 flex gap-4 items-start text-xs leading-normal">
            <CheckCircle2 className="w-5 h-5 text-brand-accent shrink-0 mt-0.5 animate-pulse" />
            <div className="space-y-1">
              <span className="font-bold text-white uppercase tracking-wider block">
                Step {activeStepInfo.step}: {activeStepInfo.title}
              </span>
              <p className="text-gray-300">{activeStepInfo.desc}</p>
              {activeStepInfo.account_number && (
                <div className="pt-2 font-mono text-[10px] text-gray-400 flex gap-4">
                  <span>Linked Account: #{activeStepInfo.account_number}</span>
                  <span>Hold Status: {activeStepInfo.npci_hold_status}</span>
                  {activeStepInfo.recovered_amount !== "₹0" && (
                    <span className="text-state-success">
                      Funds Secured: {activeStepInfo.recovered_amount}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Top metrics grids */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="glass-panel p-5 rounded-xl border-white/10 space-y-2">
            <div className="flex justify-between items-center text-xs text-gray-400 uppercase tracking-wider">
              <span>{"Today's Fraud Attempts"}</span>
              <AlertTriangle className="w-4 h-4 text-state-warning" />
            </div>
            <div className="text-3xl font-extrabold text-white">
              {stats?.attempts}
            </div>
            <div className="text-[10px] text-gray-500">
              Linked to spoofing groups
            </div>
          </div>

          <div className="glass-panel p-5 rounded-xl border-white/10 space-y-2">
            <div className="flex justify-between items-center text-xs text-gray-400 uppercase tracking-wider">
              <span>Blocked Transactions</span>
              <Shield className="w-4 h-4 text-brand-primary" />
            </div>
            <div className="text-3xl font-extrabold text-brand-primary">
              {stats?.blocked_tx}
            </div>
            <div className="text-[10px] text-gray-500">
              Halted via lock patterns
            </div>
          </div>

          <div className="glass-panel p-5 rounded-xl border-white/10 space-y-2">
            <div className="flex justify-between items-center text-xs text-gray-400 uppercase tracking-wider">
              <span>Recovered Funds</span>
              <BankIcon className="w-4 h-4 text-state-success" />
            </div>
            <div className="text-3xl font-extrabold text-state-success">
              {stats?.recovered}
            </div>
            <div className="text-[10px] text-gray-500">
              Temporary holds savings
            </div>
          </div>

          <div className="glass-panel p-5 rounded-xl border-white/10 space-y-2">
            <div className="flex justify-between items-center text-xs text-gray-400 uppercase tracking-wider">
              <span>Pending Freeze Request</span>
              <Users className="w-4 h-4 text-state-danger" />
            </div>
            <div className="text-3xl font-extrabold text-state-danger">
              {stats?.pending_freezes}
            </div>
            <div className="text-[10px] text-gray-500">
              Requires review approvals
            </div>
          </div>
        </div>

        {/* Action route buttons */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link
            href="/accounts"
            className="p-6 glass-panel rounded-xl hover:border-brand-primary/50 hover:bg-white/5 transition group space-y-2 block"
          >
            <h4 className="font-bold text-white group-hover:text-brand-primary flex items-center gap-1.5 text-xs uppercase tracking-wider">
              Account Intelligence <ArrowRight className="w-4 h-4" />
            </h4>
            <p className="text-xs text-gray-400 leading-normal">
              Search SBI, HDFC bank account balances, view GNN risk profiles,
              linked spoof phone registries and devices.
            </p>
          </Link>

          <Link
            href="/freeze-requests"
            className="p-6 glass-panel rounded-xl hover:border-brand-accent/50 hover:bg-white/5 transition group space-y-2 block"
          >
            <h4 className="font-bold text-white group-hover:text-brand-accent flex items-center gap-1.5 text-xs uppercase tracking-wider">
              Emergency intervention hold approvals{" "}
              <ArrowRight className="w-4 h-4" />
            </h4>
            <p className="text-xs text-gray-400 leading-normal">
              Review and approve pending balance locks routed by police
              investigators and Aegis automation nodes.
            </p>
          </Link>
        </div>
      </main>

      {/* 3. Footer */}
      <footer className="px-6 py-4 border-t border-white/5 text-center text-[10px] text-gray-500 uppercase tracking-widest bg-black/20">
        Aegis OS Banking Intervention Node • Connection to NPCI secure
      </footer>
    </div>
  );
}
