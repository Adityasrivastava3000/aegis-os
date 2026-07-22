"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function RootIndexRedirect() {
  const router = useRouter();

  useEffect(() => {
    router.push("/dashboard");
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center text-xs text-gray-500 animate-pulse">
      Redirecting to Bank Portal Ingress...
    </div>
  );
}
