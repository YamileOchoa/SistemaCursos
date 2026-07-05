"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ProtectedRoute from "@/components/ProtectedRoute";
import Spinner from "@/components/Spinner";
import Alert from "@/components/Alert";
import CourseCard from "@/components/CourseCard";
import { useAuth } from "@/context/AuthContext";
import * as api from "@/lib/api";
import { ApiRequestError } from "@/lib/api";
import type { Curso } from "@/types";

function DocenteContent() {
  const { user } = useAuth();
  const [cursos, setCursos] = useState<Curso[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      if (!user) return;
      try {
        // Filtra en el servidor usando el parámetro docenteId soportado por el backend
        const cursos = await api.listCourses({ docenteId: user.id });
        setCursos(cursos);
      } catch (err) {
        setError(err instanceof ApiRequestError ? err.message : "No se pudieron cargar tus cursos");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  return (
    <div className="container-app py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-ink">Mis cursos</h1>
          <p className="mt-1 text-deep/70">Crea y administra los cursos que impartes.</p>
        </div>
        <Link href="/dashboard/docente/cursos/nuevo" className="btn-primary">
          + Nuevo curso
        </Link>
      </div>

      {error && <Alert type="error" className="mb-6">{error}</Alert>}

      {loading ? (
        <Spinner />
      ) : cursos.length === 0 ? (
        <div className="card p-10 text-center text-deep/70">
          Aún no has creado ningún curso.{" "}
          <Link href="/dashboard/docente/cursos/nuevo" className="font-semibold text-steel hover:underline">
            Crea el primero
          </Link>
          .
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {cursos.map((c) => (
            <div key={c.id} className="flex flex-col gap-2">
              <CourseCard curso={c} />
              <Link
                href={`/dashboard/docente/cursos/${c.id}`}
                className="btn-outline self-start text-xs"
              >
                Gestionar curso
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function DocenteDashboardPage() {
  return (
    <ProtectedRoute roles={["docente", "administrador"]}>
      <DocenteContent />
    </ProtectedRoute>
  );
}
