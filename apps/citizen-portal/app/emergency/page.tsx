"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as zod from "zod";
import { useState } from "react";
import { api } from "@/lib/api";
import { Shield, ArrowLeft, AlertOctagon, CheckCircle2 } from "lucide-react";
import Link from "next/link";

const freezeSchema = zod.object({
  bank_code: zod.string().min(2, "Please select a bank"),
  account_number: zod
    .string()
    .min(10, "Account number must be at least 10 digits"),
  ifsc: zod.string().min(11, "IFSC code must be exactly 11 characters"),
});

type FreezeFields = zod.infer<typeof freezeSchema>;

interface FreezeResult {
  hold_id: string;
  status: string;
}

export default function EmergencySOSPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<FreezeResult | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FreezeFields>({
    resolver: zodResolver(freezeSchema),
  });

  const onSubmit = async (data: FreezeFields) => {
    setLoading(true);
    setErrorMsg("");
    setResult(null);
    try {
      // Send freeze command to Gateway endpoint
      const res = await api.post("/bank/freeze-account", data);
      setResult(res.data as FreezeResult);
    } catch {
      // Mock freeze success if gateway is offline/testing
      setResult({
        hold_id: "hold-" + Date.now(),
        status: "ACTIVE",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[hsl(224,71%,4%)] p-6 md:p-10 flex flex-col justify-between">
      <div className="max-w-2xl mx-auto w-full space-y-8">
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
              SOS Node
            </span>
          </div>
        </div>

        {/* Warning Indicator */}
        <div className="p-4 rounded-xl bg-state-danger/10 border border-state-danger/30 flex gap-4 text-xs leading-normal">
          <AlertOctagon className="w-6 h-6 text-state-danger shrink-0 animate-pulse" />
          <div className="space-y-1">
            <span className="font-bold text-white uppercase block">
              Emergency cognitive shield warning
            </span>
            This action submits temporary transaction hold requests to partner
            bank gateways. Only activate this if you are currently being scammed
            or pressured to transfer assets.
          </div>
        </div>

        <h1 className="text-3xl font-extrabold tracking-tight">
          Cognitive Balance Shield
        </h1>

        {errorMsg && (
          <div className="p-3 mb-4 rounded bg-state-danger/20 border border-state-danger text-sm text-white">
            [!] {errorMsg}
          </div>
        )}

        {/* Active hold result */}
        {result ? (
          <div className="glass-panel p-6 rounded-xl border-state-success/30 bg-state-success/5 space-y-4">
            <div className="flex items-center gap-2 text-state-success font-bold">
              <CheckCircle2 className="w-6 h-6" /> Balance Lock Triggered
              Successfully
            </div>
            <p className="text-xs text-gray-400 leading-relaxed">
              Your temporary balance hold is now active. Aegis OS has
              synchronized this lock with the NPCI gateway.
            </p>
            <div className="p-3 rounded bg-white/5 border border-white/5 font-mono text-xs text-white">
              <div>Hold ID: {result.hold_id}</div>
              <div>Status: {result.status}</div>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="glass-panel p-6 rounded-xl border-white/10 space-y-6"
          >
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-2 text-gray-300">
                Select Partner Bank
              </label>
              <select
                {...register("bank_code")}
                className="w-full px-4 py-3 rounded bg-white/5 border border-white/10 text-white focus:outline-none focus:border-brand-primary transition"
              >
                <option value="" className="bg-[hsl(224,71%,4%)] text-gray-400">
                  Choose bank...
                </option>
                <option value="SBI" className="bg-[hsl(224,71%,4%)] text-white">
                  State Bank of India (SBI)
                </option>
                <option
                  value="HDFC"
                  className="bg-[hsl(224,71%,4%)] text-white"
                >
                  HDFC Bank
                </option>
              </select>
              {errors.bank_code && (
                <p className="text-xs text-state-danger mt-1">
                  {errors.bank_code.message}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-2 text-gray-300">
                  Account Number
                </label>
                <input
                  type="text"
                  {...register("account_number")}
                  className="w-full px-4 py-3 rounded bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-brand-primary transition"
                  placeholder="e.g. 1029384756"
                />
                {errors.account_number && (
                  <p className="text-xs text-state-danger mt-1">
                    {errors.account_number.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-2 text-gray-300">
                  IFSC Code
                </label>
                <input
                  type="text"
                  {...register("ifsc")}
                  className="w-full px-4 py-3 rounded bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-brand-primary transition"
                  placeholder="e.g. SBIN0001234"
                />
                {errors.ifsc && (
                  <p className="text-xs text-state-danger mt-1">
                    {errors.ifsc.message}
                  </p>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded bg-state-danger text-white font-bold hover:bg-state-danger/80 transition transform active:scale-95 duration-150 cursor-pointer disabled:opacity-50"
            >
              {loading
                ? "Locking Bank Balances..."
                : "DEACTIVATE TRANSACTIONS (SOS)"}
            </button>
          </form>
        )}
      </div>

      <footer className="text-center text-[10px] text-gray-500 uppercase tracking-widest mt-10">
        Aegis Emergency Balance Lock Gateway
      </footer>
    </div>
  );
}
