import type { Metadata } from "next";
import { Suspense } from "react";
import { listCourses } from "@/lib/api";
import CourseCard from "@/components/CourseCard";
import CourseFilters from "@/components/CourseFilters";

export const metadata: Metadata = {
  title: "Cursos",
  description: "Explora todos los cursos disponibles en EduBlue LMS.",
};

export default async function CoursesPage({
  searchParams,
}: {
  searchParams: { search?: string; categoria?: string; nivel?: string };
}) {
  let cursos: Awaited<ReturnType<typeof listCourses>> = [];
  let errored = false;
  try {
    cursos = await listCourses(searchParams);
  } catch {
    errored = true;
  }

  return (
    <div className="container-app py-12">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-semibold text-ink">Explora nuestros cursos</h1>
        <p className="mt-1 text-deep/70">
          Encuentra el curso ideal para tu siguiente paso profesional.
        </p>
      </div>

      <Suspense fallback={null}>
        <CourseFilters />
      </Suspense>

      {errored && (
        <div className="card p-10 text-center text-deep/70">
          No se pudo conectar con el servidor. Verifica que el backend esté disponible.
        </div>
      )}

      {!errored && cursos.length === 0 && (
        <div className="card p-10 text-center text-deep/70">
          No se encontraron cursos con esos filtros.
        </div>
      )}

      {!errored && cursos.length > 0 && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {cursos.map((c) => (
            <CourseCard key={c.id} curso={c} />
          ))}
        </div>
      )}
    </div>
  );
}
