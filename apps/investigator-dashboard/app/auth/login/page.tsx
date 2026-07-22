"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as zod from "zod";
import { useRouter } from "next/navigation";
import { useDashboardStore } from "@/store/dashboardStore";
import { useState } from "react";
import { Shield } from "lucide-react";

const loginSchema = zod.object({
  badgeId: zod
    .string()
    .min(5, "Official Badge ID must be at least 5 characters"),
  secretKey: zod.string().min(6, "Secret Key must be at least 6 characters"),
});

type LoginFields = zod.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const loginUser = useDashboardStore((state) => state.login);
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFields>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFields) => {
    setLoading(true);
    setErrorMsg("");
    try {
      // Keycloak OAuth bearer simulation
      const token = "mock_jwt_token_for_badge_" + data.badgeId;
      loginUser({
        id: "badge-" + data.badgeId,
        name: "Officer " + data.badgeId,
        role: "INVESTIGATOR",
        token: token,
      });
      router.push("/dashboard");
    } catch {
      setErrorMsg("Session authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[hsl(224,60%,10%)] to-[hsl(224,71%,4%)] p-6">
      <div className="w-full max-w-md glass-panel p-8 rounded-xl shadow-2xl border-white/10">
        <div className="flex justify-center mb-4">
          <div className="p-3 rounded-full bg-brand-primary/10 border border-brand-primary/20">
            <Shield className="w-10 h-10 text-brand-primary" />
          </div>
        </div>
        <h2 className="text-3xl font-bold mb-2 tracking-tight text-center bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
          Aegis OS Control Gate
        </h2>
        <p className="text-sm text-gray-400 text-center mb-6">
          Investigator & Command Console Ingress
        </p>

        {errorMsg && (
          <div className="p-3 mb-4 rounded bg-state-danger/20 border border-state-danger text-sm text-white font-medium">
            [!] {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-2 text-gray-300">
              Official Badge ID
            </label>
            <input
              type="text"
              {...register("badgeId")}
              className="w-full px-4 py-3 rounded bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-brand-primary transition"
              placeholder="e.g. BADGE-1902"
            />
            {errors.badgeId && (
              <p className="text-xs text-state-danger mt-1">
                {errors.badgeId.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-2 text-gray-300">
              Secret key
            </label>
            <input
              type="password"
              {...register("secretKey")}
              className="w-full px-4 py-3 rounded bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-brand-primary transition"
              placeholder="••••••••"
            />
            {errors.secretKey && (
              <p className="text-xs text-state-danger mt-1">
                {errors.secretKey.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 rounded bg-brand-primary text-white font-semibold hover:bg-brand-primary/80 transition transform active:scale-95 duration-150 cursor-pointer disabled:opacity-50"
          >
            {loading ? "Verifying Credentials..." : "Authenticate Session"}
          </button>
        </form>
      </div>
    </div>
  );
}
