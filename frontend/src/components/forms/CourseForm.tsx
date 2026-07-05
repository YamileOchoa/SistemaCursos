"use client";

import { useState, FormEvent } from "react";
import type { Curso, NivelCurso } from "@/types";
import { NIVEL_LABELS } from "@/types";
import { ApiRequestError } from "@/lib/api";
import Alert from "@/components/Alert";

interface CourseFormProps {
  initial?: Partial<Curso>;
  onSubmit: (payload: Partial<Curso>) => Promise<void>;
  submitLabel?: string;
}

/**
 * Niveles exactos del enum Prisma "Nivel" en el backend.
 * Labels amigables definidos en NIVEL_LABELS (types/index.ts).
 */
const NIVELES: NivelCurso[] = ["BASICO", "INTERMEDIO", "AVANZADO"];

export default function CourseForm({ initial, onSubmit, submitLabel = "Guardar curso" }: CourseFormProps) {
  const [form, setForm] = useState({
    titulo:     initial?.titulo     ?? "",
    descripcion: initial?.descripcion ?? "",
    categoria:  initial?.categoria  ?? "",
    nivel:      (initial?.nivel as NivelCurso) ?? "BASICO",
    // Campo "imagen" coincide exactamente con el modelo Course del backend
    imagen:     initial?.imagen     ?? "",
  });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await onSubmit(form);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "No se pudo guardar el curso");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      {error && <Alert type="error">{error}</Alert>}

      <div>
        <label className="label" htmlFor="titulo">Título del curso</label>
        <input
          id="titulo"
          required
          className="input"
          value={form.titulo}
          onChange={(e) => update("titulo", e.target.value)}
          placeholder="Introducción a Next.js"
        />
      </div>

      <div>
        <label className="label" htmlFor="descripcion">Descripción</label>
        <textarea
          id="descripcion"
          required
          rows={4}
          className="input resize-none"
          value={form.descripcion}
          onChange={(e) => update("descripcion", e.target.value)}
          placeholder="¿Qué aprenderán tus estudiantes en este curso?"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="categoria">Categoría</label>
          <input
            id="categoria"
            className="input"
            value={form.categoria}
            onChange={(e) => update("categoria", e.target.value)}
            placeholder="Desarrollo web"
          />
        </div>
        <div>
          <label className="label" htmlFor="nivel">Nivel</label>
          <select
            id="nivel"
            className="input"
            value={form.nivel}
            onChange={(e) => update("nivel", e.target.value as NivelCurso)}
          >
            {NIVELES.map((n) => (
              <option key={n} value={n}>
                {NIVEL_LABELS[n]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="label" htmlFor="imagen">URL de imagen de portada (opcional)</label>
        <input
          id="imagen"
          type="url"
          className="input"
          value={form.imagen}
          onChange={(e) => update("imagen", e.target.value)}
          placeholder="https://..."
        />
      </div>

      <button type="submit" disabled={submitting} className="btn-primary mt-2 self-start">
        {submitting ? "Guardando..." : submitLabel}
      </button>
    </form>
  );
}
