import type { Metadata } from "next";
import ProtectedRoute from "@/components/ProtectedRoute";
import LessonViewer from "@/components/LessonViewer";
import { getCourse } from "@/lib/api";

export const metadata: Metadata = {
  title: "Lección",
  robots: { index: false, follow: false },
};

export default async function LessonPage({
  params,
}: {
  params: { id: string; lessonId: string };
}) {
  let courseTitle = "Curso";
  try {
    const curso = await getCourse(params.id);
    courseTitle = curso.titulo;
  } catch {
    courseTitle = "Curso";
  }

  return (
    <ProtectedRoute roles={["administrador", "docente", "estudiante"]}>
      <LessonViewer courseId={params.id} lessonId={params.lessonId} courseTitle={courseTitle} />
    </ProtectedRoute>
  );
}
