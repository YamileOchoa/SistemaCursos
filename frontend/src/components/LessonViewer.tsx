"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import * as api from "@/lib/api";
import { ApiRequestError } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import Spinner from "@/components/Spinner";
import Alert from "@/components/Alert";
import ProgressBar from "@/components/ProgressBar";
import type { Inscripcion, Leccion } from "@/types";

export default function LessonViewer({
  courseId,
  lessonId,
  courseTitle,
}: {
  courseId: string;
  lessonId: string;
  courseTitle: string;
}) {
  const { user, loading: authLoading } = useAuth();
  const [leccion, setLeccion] = useState<Leccion | null>(null);
  const [enrollment, setEnrollment] = useState<Inscripcion | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const lec = await api.getLesson(courseId, lessonId);
        setLeccion(lec);

        if (user?.rol === "estudiante") {
          try {
            const enrollments = await api.listEnrollments(courseId);
            setEnrollment(enrollments.find((e) => e.courseId === courseId) ?? null);
          } catch {
            // el estudiante puede no estar inscrito aún
          }
        }
      } catch (err) {
        setError(
          err instanceof ApiRequestError
            ? err.message
            : "No se pudo cargar la lección. Verifica tus permisos."
        );
      } finally {
        setLoading(false);
      }
    }
    if (!authLoading) load();
  }, [authLoading, user, courseId, lessonId]);

  async function toggleComplete(completado: boolean) {
    if (!enrollment) return;
    setSaving(true);
    try {
      const updated = await api.markProgress(enrollment.id, lessonId, completado);
      setEnrollment(updated);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "No se pudo actualizar el avance");
    } finally {
      setSaving(false);
    }
  }

  if (authLoading || loading) return <Spinner label="Cargando lección..." />;

  return (
    <div className="container-app max-w-3xl py-12">
      <nav className="mb-4 text-sm text-steel">
        <Link href={`/courses/${courseId}`} className="hover:underline">{courseTitle}</Link> / Lección
      </nav>

      {error && <Alert type="error" className="mb-6">{error}</Alert>}

      {leccion && (
        <>
          <h1 className="font-display text-2xl font-semibold text-ink sm:text-3xl">{leccion.titulo}</h1>
          <div className="card mt-6 whitespace-pre-line p-6 leading-relaxed text-deep/90">
            {leccion.contenido}
          </div>

          {user?.rol === "estudiante" && enrollment && (
            <div className="card mt-6 flex flex-col gap-4 p-6">
              <ProgressBar value={enrollment.porcentajeAvance} />
              <button
                onClick={() => toggleComplete(true)}
                disabled={saving}
                className="btn-primary self-start"
              >
                {saving ? "Guardando..." : "Marcar lección como completada"}
              </button>
            </div>
          )}

          {user?.rol === "estudiante" && !enrollment && (
            <Alert type="info" className="mt-6">
              Debes inscribirte al curso para registrar tu avance en esta lección.
            </Alert>
          )}
        </>
      )}
    </div>
  );
}
