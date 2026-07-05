import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import LoginForm from "@/components/forms/LoginForm";

export const metadata: Metadata = {
  title: "Iniciar sesión",
  description: "Inicia sesión en EduBlue LMS para acceder a tus cursos.",
};

export default function LoginPage() {
  return (
    <div className="container-app flex min-h-[70vh] items-center justify-center py-16">
      <div className="w-full max-w-md">
        <div className="card p-8">
          <h1 className="font-display text-2xl font-semibold text-ink">Bienvenido de nuevo</h1>
          <p className="mt-1 text-sm text-deep/70">Ingresa tus credenciales para continuar.</p>

          <div className="mt-6">
            <Suspense fallback={null}>
              <LoginForm />
            </Suspense>
          </div>

          <p className="mt-6 text-center text-sm text-deep/70">
            ¿No tienes cuenta?{" "}
            <Link href="/register" className="font-semibold text-steel hover:text-deep">
              Regístrate
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
