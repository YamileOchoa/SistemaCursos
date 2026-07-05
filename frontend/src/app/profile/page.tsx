"use client";

import { useState, FormEvent } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import RoleBadge from "@/components/RoleBadge";
import Alert from "@/components/Alert";
import { useAuth } from "@/context/AuthContext";
import * as api from "@/lib/api";
import { ApiRequestError } from "@/lib/api";
import { formatDate } from "@/lib/utils";

function ProfileContent() {
  const { user, refresh } = useAuth();
  const [nombre, setNombre] = useState(user?.nombre ?? "");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (!user) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setSaving(true);
    try {
      // El backend solo acepta "nombre" en updateMe; el email no es editable
      await api.updateMe({ nombre });
      await refresh();
      setSuccess("Perfil actualizado correctamente");
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "No se pudo actualizar el perfil");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="container-app max-w-xl py-12">
      <div className="mb-6 flex items-center gap-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-deep font-display text-2xl font-semibold text-cloud">
          {user.nombre.charAt(0).toUpperCase()}
        </div>
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink">{user.nombre}</h1>
          <div className="mt-1 flex items-center gap-2">
            <RoleBadge rol={user.rol} />
            {user.createdAt && (
              <span className="text-xs text-deep/60">Miembro desde {formatDate(user.createdAt)}</span>
            )}
          </div>
        </div>
      </div>

      <div className="card p-6">
        <h2 className="mb-4 font-display text-lg font-semibold text-ink">Editar información</h2>

        {error && <Alert type="error" className="mb-4">{error}</Alert>}
        {success && <Alert type="success" className="mb-4">{success}</Alert>}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="label" htmlFor="nombre">Nombre completo</label>
            <input
              id="nombre"
              className="input"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              required
            />
          </div>

          {/* El correo electrónico se muestra pero NO es editable:
              el backend ignora el campo "email" en el endpoint PUT /auth/me */}
          <div>
            <label className="label" htmlFor="email">Correo electrónico</label>
            <input
              id="email"
              type="email"
              className="input cursor-not-allowed opacity-60"
              value={user.email}
              readOnly
              disabled
              title="El correo electrónico no puede modificarse"
            />
            <p className="mt-1 text-xs text-deep/50">El correo no puede modificarse.</p>
          </div>

          <button type="submit" disabled={saving} className="btn-primary self-start">
            {saving ? "Guardando..." : "Guardar cambios"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <ProtectedRoute>
      <ProfileContent />
    </ProtectedRoute>
  );
}
