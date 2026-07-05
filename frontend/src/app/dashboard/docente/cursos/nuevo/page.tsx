"use client";

import { useRouter } from "next/navigation";
import ProtectedRoute from "@/components/ProtectedRoute";
import CourseForm from "@/components/forms/CourseForm";
import * as api from "@/lib/api";
import type { Curso } from "@/types";

function NewCourseContent() {
  const router = useRouter();

  async function handleCreate(payload: Partial<Curso>) {
    const curso = await api.createCourse(payload);
    router.push(`/dashboard/docente/cursos/${curso.id}`);
  }

  return (
    <div className="container-app max-w-2xl py-10">
      <h1 className="font-display text-3xl font-semibold text-ink">Nuevo curso</h1>
      <p className="mt-1 text-deep/70">Completa la información básica de tu curso.</p>

      <div className="card mt-6 p-6">
        <CourseForm onSubmit={handleCreate} submitLabel="Crear curso" />
      </div>
    </div>
  );
}

export default function NewCoursePage() {
  return (
    <ProtectedRoute roles={["docente", "administrador"]}>
      <NewCourseContent />
    </ProtectedRoute>
  );
}
