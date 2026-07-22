"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as zod from "zod";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { useState } from "react";
import Link from "next/link";

const loginSchema = zod.object({
  username: zod.string().min(3, "Username must be at least 3 characters"),
  password: zod.string().min(6, "Password must be at least 6 characters"),
});

type LoginFields = zod.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const loginUser = useAuthStore((state) => state.login);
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
      // In production/integration, this queries API Gateway auth endpoints
      // Mock login token generator for local development/test/ci run context
      const token = "mock_jwt_token_for_" + data.username;
      loginUser({
        id: "usr-" + Date.now(),
        name: data.username,
        role: "CITIZEN",
        token: token,
      });
      router.push("/dashboard");
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: string } } };
      setErrorMsg(
        error.response?.data?.error || "Login failed. Check your parameters.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[hsl(224,60%,10%)] to-[hsl(224,71%,4%)] p-6">
      <div className="w-full max-w-md glass-panel p-8 rounded-xl shadow-2xl border-white/10">
        <h2 className="text-3xl font-bold mb-2 tracking-tight text-center bg-gradient-to-r from-brand-primary to-brand-accent bg-clip-text text-transparent">
          Aegis OS Ingress
        </h2>
        <p className="text-sm text-gray-400 text-center mb-6">
          National Citizen Protection Shield Portal
        </p>

        {errorMsg && (
          <div className="p-3 mb-4 rounded bg-state-danger/20 border border-state-danger text-sm text-white font-medium">
            [!] {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-2 text-gray-300">
              Username
            </label>
            <input
              type="text"
              {...register("username")}
              className="w-full px-4 py-3 rounded bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-brand-primary transition"
              placeholder="e.g. aditya_s"
            />
            {errors.username && (
              <p className="text-xs text-state-danger mt-1">
                {errors.username.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-2 text-gray-300">
              Password
            </label>
            <input
              type="password"
              {...register("password")}
              className="w-full px-4 py-3 rounded bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-brand-primary transition"
              placeholder="••••••••"
            />
            {errors.password && (
              <p className="text-xs text-state-danger mt-1">
                {errors.password.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 rounded bg-brand-primary text-white font-semibold hover:bg-brand-primary/80 transition transform active:scale-95 duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Authenticating Session..." : "Secure Login"}
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-gray-400">
          First time reporting?{" "}
          <Link
            href="/auth/register"
            className="text-brand-accent font-semibold hover:underline"
          >
            Register Account
          </Link>
        </div>
      </div>
    </div>
  );
}
