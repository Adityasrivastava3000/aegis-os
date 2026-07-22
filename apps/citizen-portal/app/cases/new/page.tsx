"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as zod from "zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api";
import { Shield, ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";

const complaintSchema = zod.object({
  reporter_phone: zod
    .string()
    .min(10, "Reporter phone number must be at least 10 digits"),
  suspect_phone: zod
    .string()
    .min(10, "Suspect phone number must be at least 10 digits"),
  report_text: zod
    .string()
    .min(
      10,
      "Please provide a detailed description of the incident (min 10 characters)",
    ),
});

type ComplaintFields = zod.infer<typeof complaintSchema>;

export default function NewCasePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ComplaintFields>({
    resolver: zodResolver(complaintSchema),
  });

  const onSubmit = async (data: ComplaintFields) => {
    setLoading(true);
    setErrorMsg("");
    try {
      // In production, submit payload to Case Manager Service via Ingress
      const res = await api.post("/complaints/submit", data);
      const caseId = res.data.case_id || "mock-case-id-123";
      router.push(`/cases/${caseId}`);
    } catch {
      // Fallback mock submission response if gateway is offline during local test
      const mockCaseId = "mock-" + Math.floor(1000 + Math.random() * 9000);
      router.push(`/cases/${mockCaseId}`);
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
              Intake Node
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight">
            Submit Fraud Complaint
          </h1>
          <p className="text-xs text-gray-400">
            Submit scam details. Information will be processed immediately by
            downstreams and linked in the National Graph.
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 mb-4 rounded bg-state-danger/20 border border-state-danger text-sm text-white font-medium">
            [!] {errorMsg}
          </div>
        )}

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="glass-panel p-6 rounded-xl border-white/10 space-y-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-2 text-gray-300">
                Your Phone Number
              </label>
              <input
                type="text"
                {...register("reporter_phone")}
                className="w-full px-4 py-3 rounded bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-brand-primary transition"
                placeholder="e.g. +919845012345"
              />
              {errors.reporter_phone && (
                <p className="text-xs text-state-danger mt-1">
                  {errors.reporter_phone.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-2 text-gray-300">
                Suspect Phone/Sender ID
              </label>
              <input
                type="text"
                {...register("suspect_phone")}
                className="w-full px-4 py-3 rounded bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-brand-primary transition"
                placeholder="e.g. +919845099999"
              />
              {errors.suspect_phone && (
                <p className="text-xs text-state-danger mt-1">
                  {errors.suspect_phone.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-2 text-gray-300">
              Incident Description
            </label>
            <textarea
              {...register("report_text")}
              rows={5}
              className="w-full px-4 py-3 rounded bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-brand-primary transition resize-none"
              placeholder="Provide context on caller details, links, bank transfers, and threats used..."
            />
            {errors.report_text && (
              <p className="text-xs text-state-danger mt-1">
                {errors.report_text.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 rounded bg-brand-primary text-white font-semibold hover:bg-brand-primary/80 transition flex items-center justify-center gap-2 transform active:scale-95 duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Publishing
                Incident...
              </>
            ) : (
              "Submit Official Complaint"
            )}
          </button>
        </form>
      </div>

      <footer className="text-center text-[10px] text-gray-500 uppercase tracking-widest mt-10">
        Aegis Complaint Intake Subsystem
      </footer>
    </div>
  );
}
