"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { api } from "@/lib/api";
import {
  Shield,
  ArrowLeft,
  Search,
  SlidersHorizontal,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";
import { demoCase } from "@/lib/demoData";

interface CaseSummary {
  case_id: string;
  status: string;
  severity_score: number;
  created_at: string;
}

export default function CasesDirectoryPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // Fetch all cases from Case Manager via Gateway Ingress
  const { data: cases, isLoading } = useQuery<CaseSummary[]>({
    queryKey: ["all-cases"],
    queryFn: async () => {
      try {
        const res = await api.get("/cases");
        return res.data;
      } catch {
        // Fallback containing demoCase and extra mock values
        return [
          {
            case_id: demoCase.id,
            status: demoCase.status,
            severity_score: demoCase.severity_score,
            created_at: demoCase.created_at,
          },
          {
            case_id: "c8b2d1a3-ef5a-4b9b-9c7d-8e5f4a3b2c1d",
            status: "CLOSED",
            severity_score: 0.22,
            created_at: "2026-07-10 11:20 AM",
          },
        ];
      }
    },
  });

  const filteredCases = cases?.filter((c) => {
    const matchesSearch = c.case_id
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "ALL" || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-[hsl(224,71%,4%)] p-6 md:p-10 flex flex-col justify-between">
      <div className="max-w-5xl mx-auto w-full space-y-8 flex-1">
        {/* Navigation */}
        <div className="flex items-center justify-between">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 text-xs text-gray-400 hover:text-white transition"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Overview
          </Link>
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-brand-primary" />
            <span className="font-mono text-xs uppercase font-bold text-gray-400">
              Directory Node
            </span>
          </div>
        </div>

        {/* Header Title */}
        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight">
            Active Cases Directory
          </h1>
          <p className="text-xs text-gray-400">
            Search and filter complaints filed by citizens across different
            states and banking holding locks.
          </p>
        </div>

        {/* Search & Filter Layout Actions */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-4 top-3.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-brand-primary text-xs transition"
              placeholder="Search by Case ID..."
            />
          </div>

          <div className="flex items-center gap-3">
            <SlidersHorizontal className="w-4 h-4 text-gray-400 shrink-0" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-3 rounded bg-white/5 border border-white/10 text-white focus:outline-none focus:border-brand-primary text-xs transition"
            >
              <option value="ALL" className="bg-[hsl(224,71%,4%)] text-white">
                All Statuses
              </option>
              <option
                value="UNDER_INVESTIGATION"
                className="bg-[hsl(224,71%,4%)] text-white"
              >
                Under Investigation
              </option>
              <option
                value="CLOSED"
                className="bg-[hsl(224,71%,4%)] text-white"
              >
                Closed
              </option>
            </select>
          </div>
        </div>

        {/* Directory Virtualized list table */}
        <div className="glass-panel rounded-xl border-white/10 overflow-hidden">
          {isLoading ? (
            <div className="py-20 text-center text-xs text-gray-500 animate-pulse">
              Loading directory entries...
            </div>
          ) : (
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-white/5 bg-white/2 uppercase tracking-wider text-[10px] text-gray-400 font-semibold">
                  <th className="p-4">Case ID</th>
                  <th className="p-4">Risk Severity</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Registered Date</th>
                  <th className="p-4"></th>
                </tr>
              </thead>
              <tbody>
                {filteredCases?.map((c) => (
                  <tr
                    key={c.case_id}
                    className="border-b border-white/5 hover:bg-white/2 transition"
                  >
                    <td className="p-4 font-mono text-brand-accent">
                      #{c.case_id}
                    </td>
                    <td className="p-4 font-bold text-state-danger">
                      {(c.severity_score * 100).toFixed(0)}%
                    </td>
                    <td className="p-4">
                      <span
                        className={`text-[9px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full ${
                          c.status === "CLOSED"
                            ? "bg-state-success/15 border border-state-success/30 text-state-success"
                            : "bg-state-warning/15 border border-state-warning/30 text-state-warning"
                        }`}
                      >
                        {c.status}
                      </span>
                    </td>
                    <td className="p-4 text-gray-400">{c.created_at}</td>
                    <td className="p-4 text-right">
                      <Link
                        href={`/cases/${c.case_id}`}
                        className="inline-flex items-center gap-1 hover:text-brand-accent transition text-gray-400 font-semibold"
                      >
                        View File <ChevronRight className="w-4 h-4" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <footer className="text-center text-[10px] text-gray-500 uppercase tracking-widest mt-10">
        Aegis Case Registry Node
      </footer>
    </div>
  );
}
