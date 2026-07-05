"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { ApiRequestError } from "@/lib/api";
import { roleHome } from "@/lib/utils";
import Alert from "@/components/Alert";

export default function RegisterForm() {
  const { register } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({
    nombre: "",
    email: "",
    password: "",
    confirm: "",
    rol: "estudiante" as "estudiante" | "docente",
  });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (form.password !== form.confirm) {
      setError("Las contraseñas no coinciden");
      return;
    }
    if (form.password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres");
      return;
    }

    setSubmitting(true);
    try {
      const user = await register({
        nombre: form.nombre,
        email: form.email,
        password: form.password,
        rol: form.rol,
      });
      router.push(roleHome(user.rol));
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "No se pudo completar el registro");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      {error && <Alert type="error">{error}</Alert>}

      <div>
        <label className="label" htmlFor="nombre">Nombre completo</label>
        <input
          id="nombre"
          required
          className="input"
          value={form.nombre}
          onChange={(e) => update("nombre", e.target.value)}
          placeholder="Ana Torres"
        />
      </div>

      <div>
        <label className="label" htmlFor="email">Correo electrónico</label>
        <input
          id="email"
          type="email"
          required
          className="input"
          value={form.email}
          onChange={(e) => update("email", e.target.value)}
          placeholder="tucorreo@ejemplo.com"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="password">Contraseña</label>
          <input
            id="password"
            type="password"
            required
            minLength={6}
            className="input"
            value={form.password}
            onChange={(e) => update("password", e.target.value)}
            placeholder="••••••••"
          />
        </div>
        <div>
          <label className="label" htmlFor="confirm">Confirmar contraseña</label>
          <input
            id="confirm"
            type="password"
            required
            minLength={6}
            className="input"
            value={form.confirm}
            onChange={(e) => update("confirm", e.target.value)}
            placeholder="••••••••"
          />
        </div>
      </div>

      <fieldset>
        <legend className="label">Quiero registrarme como</legend>
        <div className="grid grid-cols-2 gap-3">
          {(["estudiante", "docente"] as const).map((r) => (
            <label
              key={r}
              className={`cursor-pointer rounded-xl border px-4 py-3 text-center text-sm font-medium capitalize transition ${
                form.rol === r
                  ? "border-deep bg-deep text-cloud"
                  : "border-mist text-deep hover:bg-mist/40"
              }`}
            >
              <input
                type="radio"
                name="rol"
                value={r}
                checked={form.rol === r}
                onChange={() => update("rol", r)}
                className="sr-only"
              />
              {r}
            </label>
          ))}
        </div>
      </fieldset>

      <button type="submit" disabled={submitting} className="btn-primary mt-2 w-full">
        {submitting ? "Creando cuenta..." : "Crear cuenta"}
      </button>
    </form>
  );
}
