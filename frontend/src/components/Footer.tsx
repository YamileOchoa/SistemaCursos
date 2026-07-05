import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-mist/60 bg-white">
      <div className="container-app flex flex-col items-center justify-between gap-4 py-8 text-sm text-deep/70 sm:flex-row">
        <p>© {new Date().getFullYear()} EduBlue LMS. Proyecto académico.</p>
        <div className="flex gap-5">
          <Link href="/courses" className="hover:text-ink">Cursos</Link>
          <Link href="/login" className="hover:text-ink">Iniciar sesión</Link>
          <Link href="/register" className="hover:text-ink">Crear cuenta</Link>
        </div>
      </div>
    </footer>
  );
}
