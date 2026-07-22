"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as zod from "zod";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { useState } from "react";
import Link from "next/link";

const registerSchema = zod
  .object({
    username: zod.string().min(3, "Username must be at least 3 characters"),
    email: zod.string().email("Invalid email address"),
    password: zod.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: zod
      .string()
      .min(6, "Password confirm must be at least 6 characters"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type RegisterFields = zod.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const loginUser = useAuthStore((state) => state.login);
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFields>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFields) => {
    setLoading(true);
    setErrorMsg("");
    try {
      // In production/integration, this queries API Gateway register endpoints
      // Mock registration auto-login for testing/hackathon context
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
        error.response?.data?.error || "Registration failed. Try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[hsl(224,60%,10%)] to-[hsl(224,71%,4%)] p-6">
      <div className="w-full max-w-md glass-panel p-8 rounded-xl shadow-2xl border-white/10">
        <h2 className="text-3xl font-bold mb-2 tracking-tight text-center bg-gradient-to-r from-brand-primary to-brand-accent bg-clip-text text-transparent">
          Register Aegis Shield
        </h2>
        <p className="text-sm text-gray-400 text-center mb-6">
          Create National Digital Safety Ingress Profile
        </p>

        {errorMsg && (
          <div className="p-3 mb-4 rounded bg-state-danger/20 border border-state-danger text-sm text-white font-medium">
            [!] {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
              Email Address
            </label>
            <input
              type="email"
              {...register("email")}
              className="w-full px-4 py-3 rounded bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-brand-primary transition"
              placeholder="e.g. aditya@safety.in"
            />
            {errors.email && (
              <p className="text-xs text-state-danger mt-1">
                {errors.email.message}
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

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-2 text-gray-300">
              Confirm Password
            </label>
            <input
              type="password"
              {...register("confirmPassword")}
              className="w-full px-4 py-3 rounded bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-brand-primary transition"
              placeholder="••••••••"
            />
            {errors.confirmPassword && (
              <p className="text-xs text-state-danger mt-1">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 rounded bg-brand-primary text-white font-semibold hover:bg-brand-primary/80 transition transform active:scale-95 duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Creating Profile..." : "Register Shield"}
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-gray-400">
          Already registered?{" "}
          <Link
            href="/auth/login"
            className="text-brand-accent font-semibold hover:underline"
          >
            Secure Login
          </Link>
        </div>
      </div>
    </div>
  );
}
