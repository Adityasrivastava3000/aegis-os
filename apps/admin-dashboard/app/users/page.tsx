"use client";

import { useState } from "react";
import {
  Shield,
  ArrowLeft,
  Search,
  UserCheck,
  UserX,
  KeyRound,
} from "lucide-react";
import Link from "next/link";

interface UserItem {
  id: string;
  name: string;
  role: string;
  department: string;
  status: "ACTIVE" | "LOCKED";
  last_login: string;
}

export default function UserManagementPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [users, setUsers] = useState<UserItem[]>([
    {
      id: "usr-101",
      name: "Insp. Dev Sharma",
      role: "INVESTIGATOR",
      department: "Delhi Police (Dwarka)",
      status: "ACTIVE",
      last_login: "10 mins ago",
    },
    {
      id: "usr-102",
      name: "Officer Priya Rao",
      role: "INVESTIGATOR",
      department: "Cyber Cell Noida",
      status: "ACTIVE",
      last_login: "2 hours ago",
    },
    {
      id: "usr-103",
      name: "Bank Mgr. Amit Sen",
      role: "BANK_PORTAL",
      department: "State Bank of India",
      status: "ACTIVE",
      last_login: "Yesterday",
    },
    {
      id: "usr-104",
      name: "Gov Agent Kabir Roy",
      role: "ADMIN",
      department: "Customs Registry",
      status: "LOCKED",
      last_login: "5 days ago",
    },
  ]);

  const toggleLock = (userId: string) => {
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id === userId) {
          const newStatus = u.status === "ACTIVE" ? "LOCKED" : "ACTIVE";
          return { ...u, status: newStatus };
        }
        return u;
      }),
    );
  };

  const handleResetPassword = (name: string) => {
    alert(`Dispatched temporary Keycloak password reset token for: ${name}`);
  };

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.department.toLowerCase().includes(searchTerm.toLowerCase()),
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
              Users Terminal
            </span>
          </div>
        </div>

        {/* Title */}
        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight">
            Identity & User Directory
          </h1>
          <p className="text-xs text-gray-400">
            Audit investigator sessions, toggle locks, and dispatch credentials
            reset triggers across Keycloak realms.
          </p>
        </div>

        {/* Filter Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-4 top-3.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-11 pr-4 py-3 rounded bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-brand-primary text-xs transition"
            placeholder="Search users by name, role or unit..."
          />
        </div>

        {/* Users Table Grid */}
        <div className="glass-panel rounded-xl border-white/10 overflow-hidden text-xs">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 bg-white/2 uppercase tracking-wider text-[10px] text-gray-400 font-semibold">
                <th className="p-4">UserID</th>
                <th className="p-4">Name</th>
                <th className="p-4">Authorization Role</th>
                <th className="p-4">Department Unit</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((u) => (
                <tr
                  key={u.id}
                  className="border-b border-white/5 hover:bg-white/2 transition"
                >
                  <td className="p-4 font-mono text-gray-400">{u.id}</td>
                  <td className="p-4 font-bold text-white">{u.name}</td>
                  <td className="p-4 font-mono text-brand-accent">{u.role}</td>
                  <td className="p-4 text-gray-400">{u.department}</td>
                  <td className="p-4">
                    <span
                      className={`text-[9px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full ${
                        u.status === "ACTIVE"
                          ? "bg-state-success/15 border border-state-success/30 text-state-success"
                          : "bg-state-danger/15 border border-state-danger/30 text-state-danger"
                      }`}
                    >
                      {u.status}
                    </span>
                  </td>
                  <td className="p-4 text-right flex justify-end gap-2">
                    <button
                      onClick={() => toggleLock(u.id)}
                      className={`p-2 rounded border transition ${
                        u.status === "ACTIVE"
                          ? "bg-state-danger/10 border-state-danger/30 text-state-danger hover:bg-state-danger/20"
                          : "bg-state-success/10 border-state-success/30 text-state-success hover:bg-state-success/20"
                      }`}
                      title={
                        u.status === "ACTIVE"
                          ? "Lock Account"
                          : "Unlock Account"
                      }
                    >
                      {u.status === "ACTIVE" ? (
                        <UserX className="w-3.5 h-3.5" />
                      ) : (
                        <UserCheck className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      onClick={() => handleResetPassword(u.name)}
                      className="p-2 rounded bg-white/5 border border-white/10 hover:border-brand-primary/50 text-gray-300 hover:text-white transition"
                      title="Reset Keycloak Password"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <footer className="text-center text-[10px] text-gray-500 uppercase tracking-widest mt-10">
        Aegis User Registry Terminal
      </footer>
    </div>
  );
}
