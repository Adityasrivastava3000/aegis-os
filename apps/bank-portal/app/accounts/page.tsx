"use client";

import { useState } from "react";
import { Shield, ArrowLeft, Search, HelpCircle } from "lucide-react";
import Link from "next/link";
import { mockTransactions } from "@/lib/bankDemo";

interface BankAccountInfo {
  account_number: string;
  risk_score: number;
  owner_name: string;
  phone_linked: string;
  device_fingerprint: string;
  freeze_status: "ACTIVE" | "INACTIVE";
}

export default function AccountIntelligencePage() {
  const [searchAccount, setSearchAccount] = useState("");
  const [activeAccount, setActiveAccount] = useState<BankAccountInfo | null>(
    null,
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchAccount.trim()) return;

    // Simulate search: if Delhi mule account matching, load risk
    if (searchAccount.includes("3029485761")) {
      setActiveAccount({
        account_number: "3029485761",
        risk_score: 0.95,
        owner_name: "Mule Delhi ACC-08",
        phone_linked: "+91 98450 99999",
        device_fingerprint: "Device Dwarka Spoof-X",
        freeze_status: "ACTIVE",
      });
    } else {
      setActiveAccount({
        account_number: searchAccount,
        risk_score: 0.12,
        owner_name: "Genuine Retail Holder",
        phone_linked: "+91 98110 54321",
        device_fingerprint: "iPhone 15 Pro",
        freeze_status: "INACTIVE",
      });
    }
  };

  return (
    <div className="min-h-screen bg-[hsl(224,71%,4%)] p-6 md:p-10 flex flex-col justify-between overflow-x-hidden">
      <div className="max-w-5xl mx-auto w-full space-y-8 flex-1">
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
              Account Intel
            </span>
          </div>
        </div>

        {/* Title */}
        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight">
            Account Risk Intelligence
          </h1>
          <p className="text-xs text-gray-400">
            Query NPCI core registries to check transaction velocities, GNN
            linked devices risk ratings, and freeze status.
          </p>
        </div>

        {/* Search Input bar */}
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="flex-1 relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-4 top-3.5" />
            <input
              type="text"
              value={searchAccount}
              onChange={(e) => setSearchAccount(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-brand-primary text-xs transition font-mono"
              placeholder="Query Account Number... (e.g. 3029485761)"
            />
          </div>
          <button
            type="submit"
            className="py-3 px-6 rounded bg-brand-primary hover:bg-brand-primary/80 transition text-xs font-bold text-white cursor-pointer"
          >
            Audit Account
          </button>
        </form>

        {/* Dynamic Account Details & Transactions grid */}
        {activeAccount ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Account Details card */}
            <div className="glass-panel p-5 rounded-xl border-white/10 space-y-6 text-xs h-fit">
              <div className="space-y-1">
                <div className="text-[10px] text-gray-400 uppercase tracking-widest">
                  Account Number
                </div>
                <h3 className="text-lg font-bold font-mono text-white">
                  #{activeAccount.account_number}
                </h3>
              </div>

              <div className="space-y-3.5 border-t border-white/5 pt-4">
                <div className="flex justify-between font-mono text-[10px]">
                  <span className="text-gray-400">Account Owner:</span>
                  <span className="text-white font-bold">
                    {activeAccount.owner_name}
                  </span>
                </div>
                <div className="flex justify-between font-mono text-[10px]">
                  <span className="text-gray-400">Linked Phone:</span>
                  <span className="text-gray-300">
                    {activeAccount.phone_linked}
                  </span>
                </div>
                <div className="flex justify-between font-mono text-[10px]">
                  <span className="text-gray-400">Linked Device:</span>
                  <span className="text-gray-300 truncate max-w-[150px]">
                    {activeAccount.device_fingerprint}
                  </span>
                </div>
                <div className="flex justify-between font-mono text-[10px]">
                  <span className="text-gray-400">GNN Risk score:</span>
                  <span
                    className={`font-bold ${activeAccount.risk_score > 0.8 ? "text-state-danger" : "text-state-success"}`}
                  >
                    {(activeAccount.risk_score * 100).toFixed(0)}%
                  </span>
                </div>
                <div className="flex justify-between font-mono text-[10px] items-center">
                  <span className="text-gray-400">Freeze Status:</span>
                  <span
                    className={`text-[8px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full ${
                      activeAccount.freeze_status === "ACTIVE"
                        ? "bg-state-danger/15 border border-state-danger/30 text-state-danger"
                        : "bg-state-success/15 border border-state-success/30 text-state-success"
                    }`}
                  >
                    {activeAccount.freeze_status}
                  </span>
                </div>
              </div>
            </div>

            {/* Transactions History panel */}
            <div className="lg:col-span-2 space-y-4">
              <h3 className="text-md font-bold">
                Transaction History Intelligence
              </h3>
              <div className="glass-panel rounded-xl border-white/10 overflow-hidden text-xs">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/5 bg-white/2 uppercase tracking-wider text-[9px] text-gray-400 font-semibold">
                      <th className="p-4">TxID</th>
                      <th className="p-4">Source Account</th>
                      <th className="p-4">Target Destination</th>
                      <th className="p-4">Transfer Amount</th>
                      <th className="p-4">Velocity Risk</th>
                      <th className="p-4">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mockTransactions.map((tx) => (
                      <tr
                        key={tx.id}
                        className="border-b border-white/5 hover:bg-white/2 transition"
                      >
                        <td className="p-4 font-mono text-gray-400">{tx.id}</td>
                        <td className="p-4 text-white">{tx.source}</td>
                        <td className="p-4 text-white font-mono">
                          {tx.target}
                        </td>
                        <td className="p-4 font-bold text-white">
                          ₹{tx.amount.toLocaleString()}
                        </td>
                        <td
                          className={`p-4 font-bold ${tx.risk > 0.8 ? "text-state-danger" : "text-state-success"}`}
                        >
                          {(tx.risk * 100).toFixed(0)}%
                        </td>
                        <td className="p-4 text-gray-400 font-mono">
                          {tx.time}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-gray-500 gap-2 border border-dashed border-white/10 rounded-xl">
            <HelpCircle className="w-8 h-8 text-gray-600 animate-pulse" />
            <span>
              Search account digits to display GNN links and ledger items
            </span>
          </div>
        )}
      </div>

      <footer className="text-center text-[10px] text-gray-500 uppercase tracking-widest mt-10">
        Aegis Account Intelligence Terminal
      </footer>
    </div>
  );
}
