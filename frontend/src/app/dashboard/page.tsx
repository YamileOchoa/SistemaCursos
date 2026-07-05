"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { roleHome } from "@/lib/utils";
import Spinner from "@/components/Spinner";

export default function DashboardRedirect() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    router.replace(user ? roleHome(user.rol) : "/login");
  }, [loading, user, router]);

  return <Spinner label="Redirigiendo a tu panel..." />;
}
