"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Spinner from "./Spinner";
import type { Rol } from "@/types";

export default function ProtectedRoute({
  roles,
  children,
}: {
  roles?: Rol[];
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (roles && !roles.includes(user.rol)) {
      router.replace("/unauthorized");
    }
  }, [loading, user, roles, router]);

  if (loading || !user || (roles && !roles.includes(user.rol))) {
    return <Spinner label="Verificando acceso..." />;
  }

  return <>{children}</>;
}
