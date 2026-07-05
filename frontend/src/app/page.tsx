import Link from "next/link";
import type { Metadata } from "next";
import { listCourses } from "@/lib/api";
import CourseCard from "@/components/CourseCard";

export const metadata: Metadata = {
  title: "Inicio",
  description:
    "EduBlue LMS: publica cursos, inscríbete y sigue tu avance lección a lección, todo en un solo lugar.",
};

export const revalidate = 60;

export default async function HomePage() {
  let cursos: Awaited<ReturnType<typeof listCourses>> = [];
  try {
    cursos = (await listCourses()).slice(0, 3);
  } catch {
    cursos = [];
  }

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden bg-ink">
        <div className="pointer-events-none absolute inset-0 opacity-40">
          <div className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-deep blur-3xl" />
          <div className="absolute -right-16 top-32 h-72 w-72 rounded-full bg-steel/40 blur-3xl" />
        </div>
        <div className="container-app relative flex flex-col items-start gap-6 py-20 sm:py-28">
          <span className="rounded-full bg-mist/20 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-mist">
            Plataforma de cursos
          </span>
          <h1 className="max-w-2xl font-display text-4xl font-semibold leading-tight text-cloud sm:text-5xl">
            Aprende, enseña y avanza a tu propio ritmo.
          </h1>
          <p className="max-w-xl text-lg text-mist/90">
            EduBlue conecta docentes y estudiantes en un mismo espacio: publica cursos,
            organiza lecciones y visualiza el progreso de cada inscripción en tiempo real.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link href="/courses" className="btn-secondary">
              Explorar cursos
            </Link>
            <Link href="/register" className="btn-outline border-mist text-cloud hover:bg-mist hover:text-ink">
              Crear cuenta gratis
            </Link>
          </div>
        </div>
      </section>

      {/* VALUE PROPS */}
      <section className="container-app grid grid-cols-1 gap-6 py-16 sm:grid-cols-3">
        {[
          {
            title: "Cursos organizados",
            desc: "Estructura tus cursos en lecciones claras, con orden y contenido dedicado.",
          },
          {
            title: "Seguimiento real",
            desc: "Cada inscripción calcula automáticamente el porcentaje de avance.",
          },
          {
            title: "Roles definidos",
            desc: "Administrador, docente y estudiante, cada uno con su propio panel.",
          },
        ].map((f) => (
          <div key={f.title} className="card p-6">
            <h3 className="font-display text-lg font-semibold text-ink">{f.title}</h3>
            <p className="mt-2 text-sm text-deep/70">{f.desc}</p>
          </div>
        ))}
      </section>

      {/* FEATURED COURSES */}
      <section className="container-app pb-20">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="font-display text-2xl font-semibold text-ink">Cursos destacados</h2>
          <Link href="/courses" className="text-sm font-semibold text-steel hover:text-deep">
            Ver todos →
          </Link>
        </div>

        {cursos.length === 0 ? (
          <div className="card p-10 text-center text-deep/70">
            Aún no hay cursos publicados. ¡Sé el primero en crear uno!
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {cursos.map((c) => (
              <CourseCard key={c.id} curso={c} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
