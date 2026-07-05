import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-app flex min-h-[60vh] flex-col items-center justify-center gap-4 py-16 text-center">
      <span className="font-display text-6xl font-semibold text-mist">404</span>
      <h1 className="font-display text-2xl font-semibold text-ink">Página no encontrada</h1>
      <p className="max-w-md text-deep/70">
        El contenido que buscas no existe o fue movido.
      </p>
      <Link href="/" className="btn-primary mt-2">Volver al inicio</Link>
    </div>
  );
}
