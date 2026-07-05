"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ProtectedRoute from "@/components/ProtectedRoute";
import Spinner from "@/components/Spinner";
import Alert from "@/components/Alert";
import * as api from "@/lib/api";
import { ApiRequestError } from "@/lib/api";
import type { Curso, NivelCurso, Usuario } from "@/types";
import { NIVEL_LABELS } from "@/types";
import { formatDate } from "@/lib/utils";

function AdminContent() {
  const [tab, setTab] = useState<"usuarios" | "cursos">("usuarios");
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [cursos, setCursos] = useState<Curso[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadAll() {
    setLoading(true);
    setError(null);
    try {
      const [u, c] = await Promise.all([api.listUsers(), api.listCourses()]);
      setUsuarios(u);
      setCursos(c);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "No se pudo cargar el panel");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleRoleChange(id: string, rol: string) {
    try {
      await api.updateUser(id, { rol: rol as Usuario["rol"] });
      setUsuarios((list) => list.map((u) => (u.id === id ? { ...u, rol: rol as Usuario["rol"] } : u)));
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "No se pudo actualizar el rol");
    }
  }

  async function handleDeleteUser(id: string) {
    if (!confirm("¿Eliminar este usuario?")) return;
    try {
      await api.deleteUser(id);
      setUsuarios((list) => list.filter((u) => u.id !== id));
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "No se pudo eliminar el usuario");
    }
  }

  async function handleDeleteCourse(id: string) {
    if (!confirm("¿Eliminar este curso?")) return;
    try {
      await api.deleteCourse(id);
      setCursos((list) => list.filter((c) => c.id !== id));
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "No se pudo eliminar el curso");
    }
  }

  return (
    <div className="container-app py-10">
      <h1 className="font-display text-3xl font-semibold text-ink">Panel de administración</h1>
      <p className="mt-1 text-deep/70">Gestiona usuarios, roles y cursos de la plataforma.</p>

      <div className="mt-6 flex gap-2">
        <button
          onClick={() => setTab("usuarios")}
          className={`btn ${tab === "usuarios" ? "bg-ink text-cloud" : "bg-mist/50 text-deep"}`}
        >
          Usuarios ({usuarios.length})
        </button>
        <button
          onClick={() => setTab("cursos")}
          className={`btn ${tab === "cursos" ? "bg-ink text-cloud" : "bg-mist/50 text-deep"}`}
        >
          Cursos ({cursos.length})
        </button>
      </div>

      {error && <Alert type="error" className="mt-6">{error}</Alert>}

      {loading ? (
        <Spinner />
      ) : tab === "usuarios" ? (
        <div className="card mt-6 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-mist bg-mist/20 text-deep">
              <tr>
                <th className="px-4 py-3">Nombre</th>
                <th className="px-4 py-3">Correo</th>
                <th className="px-4 py-3">Rol</th>
                <th className="px-4 py-3">Registrado</th>
                <th className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((u) => (
                <tr key={u.id} className="border-b border-mist/50 last:border-0">
                  <td className="px-4 py-3 font-medium text-ink">{u.nombre}</td>
                  <td className="px-4 py-3 text-deep/70">{u.email}</td>
                  <td className="px-4 py-3">
                    <select
                      value={u.rol}
                      onChange={(e) => handleRoleChange(u.id, e.target.value)}
                      className="rounded-lg border border-mist bg-white px-2 py-1 text-xs"
                    >
                      <option value="estudiante">Estudiante</option>
                      <option value="docente">Docente</option>
                      <option value="administrador">Administrador</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-deep/60">{formatDate(u.createdAt)}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => handleDeleteUser(u.id)}
                      className="text-xs font-semibold text-red-600 hover:underline"
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {usuarios.length === 0 && (
            <p className="p-6 text-center text-deep/60">No hay usuarios registrados aún.</p>
          )}
        </div>
      ) : (
        <div className="card mt-6 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-mist bg-mist/20 text-deep">
              <tr>
                <th className="px-4 py-3">Curso</th>
                <th className="px-4 py-3">Docente</th>
                <th className="px-4 py-3">Nivel</th>
                <th className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {cursos.map((c) => (
                <tr key={c.id} className="border-b border-mist/50 last:border-0">
                  <td className="px-4 py-3 font-medium text-ink">
                    <Link href={`/courses/${c.id}`} className="hover:underline">{c.titulo}</Link>
                  </td>
                  <td className="px-4 py-3 text-deep/70">{c.docente?.nombre ?? "—"}</td>
                  <td className="px-4 py-3 text-deep/70">{NIVEL_LABELS[c.nivel as NivelCurso] ?? c.nivel ?? "—"}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => handleDeleteCourse(c.id)}
                      className="text-xs font-semibold text-red-600 hover:underline"
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {cursos.length === 0 && (
            <p className="p-6 text-center text-deep/60">No hay cursos publicados aún.</p>
          )}
        </div>
      )}
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <ProtectedRoute roles={["administrador"]}>
      <AdminContent />
    </ProtectedRoute>
  );
}
