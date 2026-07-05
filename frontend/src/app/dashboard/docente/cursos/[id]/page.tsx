"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import ProtectedRoute from "@/components/ProtectedRoute";
import CourseForm from "@/components/forms/CourseForm";
import LessonForm from "@/components/forms/LessonForm";
import Spinner from "@/components/Spinner";
import Alert from "@/components/Alert";
import ProgressBar from "@/components/ProgressBar";
import * as api from "@/lib/api";
import { ApiRequestError } from "@/lib/api";
import type { Curso, EstadoInscripcion, Inscripcion, Leccion } from "@/types";
import { ESTADO_INSCRIPCION_LABELS } from "@/types";

function ManageCourseContent() {
  const params = useParams<{ id: string }>();
  const courseId = params.id;

  const [curso, setCurso] = useState<Curso | null>(null);
  const [lecciones, setLecciones] = useState<Leccion[]>([]);
  const [inscripciones, setInscripciones] = useState<Inscripcion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingLesson, setEditingLesson] = useState<Leccion | null>(null);
  const [addingLesson, setAddingLesson] = useState(false);

  async function loadAll() {
    setLoading(true);
    setError(null);
    try {
      const [c, l] = await Promise.all([api.getCourse(courseId), api.listLessons(courseId)]);
      setCurso(c);
      setLecciones(l);
      try {
        const e = await api.listEnrollments(courseId);
        setInscripciones(e);
      } catch {
        setInscripciones([]);
      }
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "No se pudo cargar el curso");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId]);

  async function handleUpdateCourse(payload: Partial<Curso>) {
    const updated = await api.updateCourse(courseId, payload);
    setCurso(updated);
  }

  async function handleCreateLesson(payload: Partial<Leccion>) {
    const nueva = await api.createLesson(courseId, payload);
    setLecciones((list) => [...list, nueva]);
    setAddingLesson(false);
  }

  async function handleUpdateLesson(id: string, payload: Partial<Leccion>) {
    const actualizada = await api.updateLesson(courseId, id, payload);
    setLecciones((list) => list.map((l) => (l.id === id ? actualizada : l)));
    setEditingLesson(null);
  }

  async function handleDeleteLesson(id: string) {
    if (!confirm("¿Eliminar esta lección?")) return;
    try {
      await api.deleteLesson(courseId, id);
      setLecciones((list) => list.filter((l) => l.id !== id));
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "No se pudo eliminar la lección");
    }
  }

  if (loading) return <Spinner />;
  if (!curso) return <Alert type="error">No se encontró el curso.</Alert>;

  const sortedLessons = lecciones.slice().sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0));

  return (
    <div className="container-app max-w-4xl py-10">
      <h1 className="font-display text-3xl font-semibold text-ink">Gestionar: {curso.titulo}</h1>
      <p className="mt-1 text-deep/70">Edita la información, agrega lecciones y revisa el avance de tus estudiantes.</p>

      {error && <Alert type="error" className="mt-6">{error}</Alert>}

      <section className="card mt-8 p-6">
        <h2 className="mb-4 font-display text-xl font-semibold text-ink">Información del curso</h2>
        <CourseForm initial={curso} onSubmit={handleUpdateCourse} submitLabel="Guardar cambios" />
      </section>

      <section className="card mt-8 p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-ink">Lecciones ({sortedLessons.length})</h2>
          {!addingLesson && (
            <button onClick={() => setAddingLesson(true)} className="btn-secondary text-xs">
              + Agregar lección
            </button>
          )}
        </div>

        {addingLesson && (
          <div className="mb-6 rounded-xl border border-mist p-4">
            <LessonForm
              onSubmit={handleCreateLesson}
              onCancel={() => setAddingLesson(false)}
              submitLabel="Crear lección"
            />
          </div>
        )}

        <div className="flex flex-col gap-3">
          {sortedLessons.map((lec) =>
            editingLesson?.id === lec.id ? (
              <div key={lec.id} className="rounded-xl border border-mist p-4">
                <LessonForm
                  initial={lec}
                  onSubmit={(payload) => handleUpdateLesson(lec.id, payload)}
                  onCancel={() => setEditingLesson(null)}
                  submitLabel="Guardar cambios"
                />
              </div>
            ) : (
              <div
                key={lec.id}
                className="flex items-center justify-between rounded-xl border border-mist/60 px-4 py-3"
              >
                <div>
                  <span className="text-xs font-semibold text-steel">#{lec.orden ?? "-"}</span>
                  <p className="font-medium text-ink">{lec.titulo}</p>
                </div>
                <div className="flex gap-3 text-xs font-semibold">
                  <button onClick={() => setEditingLesson(lec)} className="text-steel hover:underline">
                    Editar
                  </button>
                  <button onClick={() => handleDeleteLesson(lec.id)} className="text-red-600 hover:underline">
                    Eliminar
                  </button>
                </div>
              </div>
            )
          )}
          {sortedLessons.length === 0 && !addingLesson && (
            <p className="text-sm text-deep/60">Aún no hay lecciones. Agrega la primera.</p>
          )}
        </div>
      </section>

      <section className="card mt-8 p-6">
        <h2 className="mb-4 font-display text-xl font-semibold text-ink">
          Estudiantes inscritos ({inscripciones.length})
        </h2>
        {inscripciones.length === 0 ? (
          <p className="text-sm text-deep/60">Aún no hay estudiantes inscritos en este curso.</p>
        ) : (
          <div className="flex flex-col gap-4">
            {inscripciones.map((ins) => (
              <div key={ins.id} className="rounded-xl border border-mist/60 p-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-medium text-ink">{ins.estudiante?.nombre ?? "Estudiante"}</span>
                  <span className="text-xs uppercase text-steel">{ESTADO_INSCRIPCION_LABELS[ins.estado as EstadoInscripcion] ?? ins.estado}</span>
                </div>
                <ProgressBar value={ins.porcentajeAvance} />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default function ManageCoursePage() {
  return (
    <ProtectedRoute roles={["docente", "administrador"]}>
      <ManageCourseContent />
    </ProtectedRoute>
  );
}
