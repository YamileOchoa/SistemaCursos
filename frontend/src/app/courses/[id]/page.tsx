import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { getCourse, listLessons } from "@/lib/api";
import CourseDetailActions from "@/components/CourseDetailActions";
import { ApiRequestError } from "@/lib/api";
import type { NivelCurso } from "@/types";
import { NIVEL_LABELS } from "@/types";

interface Props {
  params: { id: string };
}

async function fetchCourse(id: string) {
  try {
    return await getCourse(id);
  } catch (err) {
    if (err instanceof ApiRequestError && err.status === 404) return null;
    throw err;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const curso = await fetchCourse(params.id);
  if (!curso) return { title: "Curso no encontrado" };
  return {
    title: curso.titulo,
    description: curso.descripcion?.slice(0, 155),
    openGraph: {
      title: curso.titulo,
      description: curso.descripcion?.slice(0, 155),
      images: curso.imagen ? [curso.imagen] : undefined,
    },
  };
}

export default async function CourseDetailPage({ params }: Props) {
  const curso = await fetchCourse(params.id);
  if (!curso) notFound();

  let lecciones: Awaited<ReturnType<typeof listLessons>> = [];
  try {
    lecciones = await listLessons(params.id);
  } catch {
    lecciones = [];
  }

  return (
    <div className="container-app grid grid-cols-1 gap-10 py-12 lg:grid-cols-[1fr_320px]">
      <div>
        <nav className="mb-4 text-sm text-steel">
          <Link href="/courses" className="hover:underline">Cursos</Link> / {curso.titulo}
        </nav>

        {curso.imagen && (
          <div className="relative mb-6 h-64 w-full overflow-hidden rounded-2xl bg-deep">
            <Image src={curso.imagen} alt={curso.titulo} fill className="object-cover" priority />
          </div>
        )}

        <div className="mb-2 flex flex-wrap gap-2">
          {curso.categoria && (
            <span className="rounded-full bg-mist/60 px-3 py-1 text-xs font-semibold text-deep">
              {curso.categoria}
            </span>
          )}
          {curso.nivel && (
            <span className="rounded-full bg-deep px-3 py-1 text-xs font-semibold text-cloud">
              {NIVEL_LABELS[curso.nivel as NivelCurso] ?? curso.nivel}
            </span>
          )}
        </div>

        <h1 className="font-display text-3xl font-semibold text-ink">{curso.titulo}</h1>
        {curso.docente?.nombre && (
          <p className="mt-1 text-sm text-steel">Impartido por {curso.docente.nombre}</p>
        )}
        <p className="mt-4 whitespace-pre-line text-deep/80">{curso.descripcion}</p>

        <div className="mt-10">
          <h2 className="mb-4 font-display text-xl font-semibold text-ink">Contenido del curso</h2>
          {lecciones.length === 0 ? (
            <p className="text-deep/60">Este curso aún no tiene lecciones publicadas.</p>
          ) : (
            <ol className="flex flex-col gap-2">
              {lecciones
                .slice()
                .sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0))
                .map((lec, i) => (
                  <li key={lec.id}>
                    <Link
                      href={`/courses/${curso.id}/lessons/${lec.id}`}
                      className="card flex items-center gap-4 px-4 py-3 transition hover:border-steel"
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-mist text-sm font-semibold text-ink">
                        {i + 1}
                      </span>
                      <span className="font-medium text-deep">{lec.titulo}</span>
                    </Link>
                  </li>
                ))}
            </ol>
          )}
        </div>
      </div>

      <aside className="h-fit lg:sticky lg:top-24">
        <div className="card p-6">
          <h3 className="mb-4 font-display text-lg font-semibold text-ink">Sobre este curso</h3>
          <dl className="flex flex-col gap-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-deep/60">Lecciones</dt>
              <dd className="font-semibold text-ink">{lecciones.length}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-deep/60">Nivel</dt>
              <dd className="font-semibold text-ink">{NIVEL_LABELS[curso.nivel as NivelCurso] ?? curso.nivel ?? "—"}</dd>
            </div>
          </dl>
          <div className="mt-6">
            <CourseDetailActions curso={curso} />
          </div>
        </div>
      </aside>
    </div>
  );
}
