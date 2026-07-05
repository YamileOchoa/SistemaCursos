import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Acceso no autorizado" };

export default function UnauthorizedPage() {
  return (
    <div className="container-app flex min-h-[60vh] flex-col items-center justify-center gap-4 py-16 text-center">
      <span className="rounded-full bg-mist/40 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-deep">
        Error 403
      </span>
      <h1 className="font-display text-3xl font-semibold text-ink">No tienes acceso a esta sección</h1>
      <p className="max-w-md text-deep/70">
        Tu rol actual no tiene permisos para ver esta página. Si crees que es un error,
        contacta a un administrador.
      </p>
      <Link href="/" className="btn-primary mt-2">Volver al inicio</Link>
    </div>
  );
}
