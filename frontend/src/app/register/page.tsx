import type { Metadata } from "next";
import Link from "next/link";
import RegisterForm from "@/components/forms/RegisterForm";

export const metadata: Metadata = {
  title: "Crear cuenta",
  description: "Regístrate en EduBlue LMS como docente o estudiante.",
};

export default function RegisterPage() {
  return (
    <div className="container-app flex min-h-[70vh] items-center justify-center py-16">
      <div className="w-full max-w-md">
        <div className="card p-8">
          <h1 className="font-display text-2xl font-semibold text-ink">Crea tu cuenta</h1>
          <p className="mt-1 text-sm text-deep/70">
            Únete como estudiante para inscribirte en cursos, o como docente para publicarlos.
          </p>

          <div className="mt-6">
            <RegisterForm />
          </div>

          <p className="mt-6 text-center text-sm text-deep/70">
            ¿Ya tienes cuenta?{" "}
            <Link href="/login" className="font-semibold text-steel hover:text-deep">
              Inicia sesión
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
