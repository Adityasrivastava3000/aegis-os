"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as zod from "zod";
import { useRouter } from "next/navigation";
import { useBankStore } from "@/store/bankStore";
import { useState } from "react";
import { Shield } from "lucide-react";

const loginSchema = zod.object({
  officerId: zod.string().min(4, "Officer ID must be at least 4 characters"),
  secretKey: zod.string().min(6, "Secret Key must be at least 6 characters"),
  tokenMfa: zod.string().length(6, "MFA code must be exactly 6 digits"),
});

type LoginFields = zod.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const loginUser = useBankStore((state) => state.login);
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
      // Keycloak OAuth + MFA simulator
      const token = "mock_bank_jwt_token_for_" + data.officerId;
      loginUser({
        id: "bank-" + data.officerId,
        name: "Officer " + data.officerId,
        role: "BANK_PORTAL",
        token: token,
      });
      router.push("/dashboard");
    } catch {
      setErrorMsg("MFA token verification failed.");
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
          Aegis Bank Gateway
        </h2>
        <p className="text-sm text-gray-400 text-center mb-6">
          MFA Authentication & Ingress
        </p>

        {errorMsg && (
          <div className="p-3 mb-4 rounded bg-state-danger/20 border border-state-danger text-sm text-white font-medium">
            [!] {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-2 text-gray-300">
              Bank Officer ID
            </label>
            <input
              type="text"
              {...register("officerId")}
              className="w-full px-4 py-3 rounded bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-brand-primary transition text-xs"
              placeholder="e.g. sbi-compliance"
            />
            {errors.officerId && (
              <p className="text-xs text-state-danger mt-1">
                {errors.officerId.message}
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
              className="w-full px-4 py-3 rounded bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-brand-primary transition text-xs"
              placeholder="••••••••"
            />
            {errors.secretKey && (
              <p className="text-xs text-state-danger mt-1">
                {errors.secretKey.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-2 text-gray-300">
              Google Authenticator OTP (MFA)
            </label>
            <input
              type="text"
              {...register("tokenMfa")}
              className="w-full px-4 py-3 rounded bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-brand-primary transition text-xs text-center font-mono tracking-widest font-bold"
              placeholder="000000"
              maxLength={6}
            />
            {errors.tokenMfa && (
              <p className="text-xs text-state-danger mt-1">
                {errors.tokenMfa.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 rounded bg-brand-primary text-white font-semibold hover:bg-brand-primary/80 transition transform active:scale-95 duration-150 cursor-pointer disabled:opacity-50 text-xs mt-2"
          >
            {loading ? "Verifying MFA Token..." : "Authenticate Session"}
          </button>
        </form>
      </div>
    </div>
  );
}
