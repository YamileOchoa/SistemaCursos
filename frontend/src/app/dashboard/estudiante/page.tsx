"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ProtectedRoute from "@/components/ProtectedRoute";
import Spinner from "@/components/Spinner";
import Alert from "@/components/Alert";
import ProgressBar from "@/components/ProgressBar";
import * as api from "@/lib/api";
import { ApiRequestError } from "@/lib/api";
import type { EstadoInscripcion, Inscripcion } from "@/types";
import { ESTADO_INSCRIPCION_LABELS } from "@/types";

function EstudianteContent() {
  const [inscripciones, setInscripciones] = useState<Inscripcion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const list = await api.listEnrollments();
        setInscripciones(list);
      } catch (err) {
        setError(err instanceof ApiRequestError ? err.message : "No se pudieron cargar tus inscripciones");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div className="container-app py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-ink">Mi aprendizaje</h1>
          <p className="mt-1 text-deep/70">Continúa donde lo dejaste.</p>
        </div>
        <Link href="/courses" className="btn-primary">Explorar más cursos</Link>
      </div>

      {error && <Alert type="error" className="mb-6">{error}</Alert>}

      {loading ? (
        <Spinner />
      ) : inscripciones.length === 0 ? (
        <div className="card p-10 text-center text-deep/70">
          Aún no te has inscrito a ningún curso.{" "}
          <Link href="/courses" className="font-semibold text-steel hover:underline">
            Explora el catálogo
          </Link>
          .
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {inscripciones.map((ins) => (
            <div key={ins.id} className="card p-5">
              <div className="mb-1 flex items-center justify-between">
                <h3 className="font-display text-lg font-semibold text-ink">
                  {ins.curso?.titulo ?? "Curso"}
                </h3>
                <span className="rounded-full bg-mist/50 px-2.5 py-0.5 text-xs font-semibold capitalize text-deep">
                  {ESTADO_INSCRIPCION_LABELS[ins.estado as EstadoInscripcion] ?? ins.estado}
                </span>
              </div>
              <div className="mt-4">
                <ProgressBar value={ins.porcentajeAvance} />
              </div>
              <Link
                href={`/courses/${ins.courseId}`}
                className="btn-outline mt-4 w-full text-center"
              >
                Continuar curso
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function EstudianteDashboardPage() {
  return (
    <ProtectedRoute roles={["estudiante", "administrador"]}>
      <EstudianteContent />
    </ProtectedRoute>
  );
}
