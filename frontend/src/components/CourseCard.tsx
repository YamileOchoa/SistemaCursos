import Link from "next/link";
import Image from "next/image";
import type { Curso, NivelCurso } from "@/types";
import { NIVEL_LABELS } from "@/types";

const FALLBACK_IMG =
  "data:image/svg+xml;charset=utf-8," +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='400' height='240'><rect width='400' height='240' fill='#1A3D63'/><path d='M0 180 L100 120 L180 160 L260 90 L400 150 L400 240 L0 240 Z' fill='#4A7FA7' opacity='0.6'/></svg>`,
  );

export default function CourseCard({ curso }: { curso: Curso }) {
  return (
    <Link
      href={`/courses/${curso.id}`}
      className="card group flex flex-col overflow-hidden transition-transform duration-200 hover:-translate-y-1 hover:shadow-soft"
    >
      <div className="relative h-40 w-full overflow-hidden bg-deep">
        <Image
          src={curso.imagen || "/courses/default.jpg"}
          alt={curso.titulo}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {curso.nivel && (
          <span className="absolute right-3 top-3 rounded-full bg-cloud/90 px-3 py-1 text-xs font-semibold text-ink">
            {NIVEL_LABELS[curso.nivel as NivelCurso] ?? curso.nivel}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        {curso.categoria && (
          <span className="text-xs font-semibold uppercase tracking-wide text-steel">
            {curso.categoria}
          </span>
        )}
        <h3 className="font-display text-lg font-semibold text-ink line-clamp-2">
          {curso.titulo}
        </h3>
        <p className="line-clamp-2 text-sm text-deep/70">{curso.descripcion}</p>
        {curso.docente?.nombre && (
          <p className="mt-auto pt-2 text-xs text-steel">
            Docente: {curso.docente.nombre}
          </p>
        )}
      </div>
    </Link>
  );
}
