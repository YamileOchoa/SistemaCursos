"use client";

import { useState, FormEvent } from "react";
import type { Leccion } from "@/types";
import { ApiRequestError } from "@/lib/api";
import Alert from "@/components/Alert";

interface LessonFormProps {
  initial?: Partial<Leccion>;
  onSubmit: (payload: Partial<Leccion>) => Promise<void>;
  onCancel?: () => void;
  submitLabel?: string;
}

export default function LessonForm({ initial, onSubmit, onCancel, submitLabel = "Guardar lección" }: LessonFormProps) {
  const [form, setForm] = useState({
    titulo:      initial?.titulo      ?? "",
    contenido:   initial?.contenido   ?? "",
    orden:       initial?.orden       ?? 1,
    videoUrl:    initial?.videoUrl    ?? "",
    duracionMin: initial?.duracionMin ?? 0,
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
      // Construir el payload omitiendo campos vacíos opcionales
      const payload: Partial<Leccion> = {
        titulo:    form.titulo,
        contenido: form.contenido,
        orden:     form.orden,
      };
      if (form.videoUrl.trim())    payload.videoUrl    = form.videoUrl.trim();
      if (form.duracionMin > 0)    payload.duracionMin = form.duracionMin;

      await onSubmit(payload);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "No se pudo guardar la lección");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      {error && <Alert type="error">{error}</Alert>}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_120px]">
        <div>
          <label className="label" htmlFor="l-titulo">Título de la lección</label>
          <input
            id="l-titulo"
            required
            className="input"
            value={form.titulo}
            onChange={(e) => update("titulo", e.target.value)}
            placeholder="1. Configurando el proyecto"
          />
        </div>
        <div>
          <label className="label" htmlFor="l-orden">Orden</label>
          <input
            id="l-orden"
            type="number"
            min={1}
            className="input"
            value={form.orden}
            onChange={(e) => update("orden", Number(e.target.value))}
          />
        </div>
      </div>

      <div>
        <label className="label" htmlFor="l-contenido">Contenido</label>
        <textarea
          id="l-contenido"
          required
          rows={6}
          className="input resize-none"
          value={form.contenido}
          onChange={(e) => update("contenido", e.target.value)}
          placeholder="Escribe el contenido o las instrucciones de la lección..."
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_160px]">
        <div>
          <label className="label" htmlFor="l-videoUrl">URL del video (opcional)</label>
          <input
            id="l-videoUrl"
            type="url"
            className="input"
            value={form.videoUrl}
            onChange={(e) => update("videoUrl", e.target.value)}
            placeholder="https://youtube.com/..."
          />
        </div>
        <div>
          <label className="label" htmlFor="l-duracion">Duración (min)</label>
          <input
            id="l-duracion"
            type="number"
            min={0}
            className="input"
            value={form.duracionMin}
            onChange={(e) => update("duracionMin", Number(e.target.value))}
          />
        </div>
      </div>

      <div className="flex gap-3">
        <button type="submit" disabled={submitting} className="btn-primary">
          {submitting ? "Guardando..." : submitLabel}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn-outline">
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}
