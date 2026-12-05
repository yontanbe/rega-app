"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { REQUIRE_LOGIN } from "@/lib/brand";

/** Keeps signed-out visitors out of the app screens when REQUIRE_LOGIN is on. */
export default function AuthGate({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const blocked = REQUIRE_LOGIN && !loading && !user;
  useEffect(() => {
    if (blocked) router.replace("/login/");
  }, [blocked, router]);
  if (REQUIRE_LOGIN && (loading || !user)) return <div className="gate" aria-busy="true"><span className="gate-dot" /></div>;
  return <>{children}</>;
}
