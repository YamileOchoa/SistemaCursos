"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import * as api from "@/lib/api";
import { ApiRequestError } from "@/lib/api";
import Alert from "@/components/Alert";
import type { Curso, Inscripcion } from "@/types";

export default function CourseDetailActions({ curso }: { curso: Curso }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [enrollment, setEnrollment] = useState<Inscripcion | null>(null);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const isOwnerOrAdmin =
    user && (user.rol === "administrador" || (user.rol === "docente" && user.id === curso.docenteId));

  useEffect(() => {
    async function checkEnrollment() {
      if (!user || user.rol !== "estudiante") {
        setChecking(false);
        return;
      }
      try {
        const list = await api.listEnrollments(curso.id);
        setEnrollment(list.find((e) => e.courseId === curso.id) ?? null);
      } catch {
        // silencioso: si falla, simplemente se permite intentar inscribirse
      } finally {
        setChecking(false);
      }
    }
    if (!loading) checkEnrollment();
  }, [loading, user, curso.id]);

  async function handleEnroll() {
    setError(null);
    setBusy(true);
    try {
      const res = await api.enroll(curso.id);
      setEnrollment(res);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "No se pudo completar la inscripción");
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (!confirm("¿Eliminar este curso? Esta acción no se puede deshacer.")) return;
    setBusy(true);
    try {
      await api.deleteCourse(curso.id);
      router.push("/courses");
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "No se pudo eliminar el curso");
      setBusy(false);
    }
  }

  if (loading || checking) return null;

  return (
    <div className="flex flex-col gap-3">
      {error && <Alert type="error">{error}</Alert>}

      {!user && (
        <Link href={`/login?next=/courses/${curso.id}`} className="btn-primary">
          Inicia sesión para inscribirte
        </Link>
      )}

      {user && user.rol === "estudiante" && !enrollment && (
        <button onClick={handleEnroll} disabled={busy} className="btn-primary">
          {busy ? "Inscribiendo..." : "Inscribirme al curso"}
        </button>
      )}

      {user && user.rol === "estudiante" && enrollment && (
        <Alert type="success">
          Ya estás inscrito · Avance: {Math.round(enrollment.porcentajeAvance || 0)}%
        </Alert>
      )}

      {isOwnerOrAdmin && (
        <div className="flex flex-wrap gap-3">
          <Link href={`/dashboard/docente/cursos/${curso.id}`} className="btn-outline">
            Gestionar curso y lecciones
          </Link>
          <button onClick={handleDelete} disabled={busy} className="btn-danger">
            Eliminar curso
          </button>
        </div>
      )}
    </div>
  );
}
