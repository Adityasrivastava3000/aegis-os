"use client";

import { useState } from "react";
import { securityAlerts, SecurityAlert } from "@/lib/adminDemo";
import { Shield, ArrowLeft, ShieldAlert, Ban, Search } from "lucide-react";
import Link from "next/link";

export default function SecurityCenterPage() {
  const [alerts, setAlerts] = useState<SecurityAlert[]>(securityAlerts);
  const [searchTerm, setSearchTerm] = useState("");
  const [blockIp, setBlockIp] = useState("");

  const handleBlockIp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!blockIp.trim()) return;
    alert(
      `Successfully blocked IP subnet: ${blockIp}. Deployed to API Gateway rate limiting lists.`,
    );
    setBlockIp("");
  };

  const handleDismissAlert = (id: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  };

  const filteredAlerts = alerts.filter(
    (a) =>
      a.event.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.ip_address.includes(searchTerm),
  );

  return (
    <div className="min-h-screen bg-[hsl(224,71%,4%)] p-6 md:p-10 flex flex-col justify-between overflow-x-hidden">
      <div className="max-w-5xl mx-auto w-full space-y-8 flex-1">
        {/* Navigation */}
        <div className="flex items-center justify-between">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 text-xs text-gray-400 hover:text-white transition"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Executive Console
          </Link>
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-brand-primary" />
            <span className="font-mono text-xs uppercase font-bold text-gray-400">
              Security Terminal
            </span>
          </div>
        </div>

        {/* Title */}
        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight">
            Security Control Center
          </h1>
          <p className="text-xs text-gray-400">
            Monitor Keycloak RBAC failures, block malicious network ingress, and
            analyze API Gateway request thresholds.
          </p>
        </div>

        {/* Grid Area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Logs Table (2/3 Width) */}
          <div className="lg:col-span-2 space-y-4">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-state-danger" /> Threat Audit
              Logs
            </h2>

            {/* Filter */}
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-4 top-3" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-11 pr-4 py-2.5 rounded bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-brand-primary text-xs transition"
                placeholder="Search security audits..."
              />
            </div>

            {/* Logs List */}
            <div className="glass-panel rounded-xl border-white/10 overflow-hidden text-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/5 bg-white/2 uppercase tracking-wider text-[10px] text-gray-400 font-semibold">
                    <th className="p-4">Time</th>
                    <th className="p-4">Event description</th>
                    <th className="p-4">Source IP</th>
                    <th className="p-4">Severity</th>
                    <th className="p-4"></th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAlerts.map((a) => (
                    <tr
                      key={a.id}
                      className="border-b border-white/5 hover:bg-white/2 transition"
                    >
                      <td className="p-4 font-mono text-gray-400">
                        {a.timestamp}
                      </td>
                      <td className="p-4 font-bold text-white">{a.event}</td>
                      <td className="p-4 font-mono text-gray-300">
                        {a.ip_address}
                      </td>
                      <td className="p-4">
                        <span
                          className={`text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full ${
                            a.severity === "HIGH"
                              ? "bg-state-danger/15 border border-state-danger/30 text-state-danger"
                              : a.severity === "MEDIUM"
                                ? "bg-state-warning/15 border border-state-warning/30 text-state-warning"
                                : "bg-state-info/15 border border-state-info/30 text-state-info"
                          }`}
                        >
                          {a.severity}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => handleDismissAlert(a.id)}
                          className="text-[10px] text-gray-500 hover:text-white transition font-semibold"
                        >
                          Dismiss
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredAlerts.length === 0 && (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-gray-500">
                        No active security anomalies resolved.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Ban IP panel (1/3 Width) */}
          <div className="glass-panel p-5 rounded-xl border-white/10 space-y-6 h-fit">
            <h3 className="text-md font-bold flex items-center gap-2">
              <Ban className="w-5 h-5 text-state-danger" /> Deploy Access Block
            </h3>
            <form onSubmit={handleBlockIp} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300">
                  Target IP / Subnet CIDR
                </label>
                <input
                  type="text"
                  value={blockIp}
                  onChange={(e) => setBlockIp(e.target.value)}
                  className="w-full px-4 py-3 rounded bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-brand-primary transition font-mono"
                  placeholder="e.g. 198.51.100.0/24"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded bg-state-danger text-white font-bold hover:bg-state-danger/80 transition transform active:scale-95 duration-100 cursor-pointer"
              >
                BLOCK TARGET ADDRESS
              </button>
            </form>
          </div>
        </div>
      </div>

      <footer className="text-center text-[10px] text-gray-500 uppercase tracking-widest mt-10">
        Aegis Security Operations Control
      </footer>
    </div>
  );
}
