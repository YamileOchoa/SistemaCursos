// ============================================================
// Tipos TypeScript — alineados 100% con el backend (Prisma)
// ============================================================

// Roles: el backend devuelve ADMINISTRADOR/DOCENTE/ESTUDIANTE
// pero se normalizan a minúsculas en AuthContext antes de usarse
export type Rol = "administrador" | "docente" | "estudiante";

// Niveles: coinciden exactamente con el enum Nivel de Prisma
export type NivelCurso = "BASICO" | "INTERMEDIO" | "AVANZADO";

// Estado de inscripción: coinciden con el enum EstadoInscripcion de Prisma
export type EstadoInscripcion = "ACTIVO" | "COMPLETADO" | "CANCELADO";

export interface Usuario {
  id: string;
  nombre: string;
  email: string;
  rol: Rol;
  avatar?: string;
  activo?: boolean;
  createdAt?: string;
}

export interface Curso {
  id: string;
  titulo: string;
  descripcion: string;
  categoria?: string;
  /** Coincide con el campo "imagen" del modelo Course en Prisma */
  imagen?: string;
  nivel?: NivelCurso | string;
  precio?: number;
  publicado?: boolean;
  docenteId?: string;
  docente?: Pick<Usuario, "id" | "nombre" | "email">;
  lecciones?: Leccion[];
  createdAt?: string;
  updatedAt?: string;
}

export interface Leccion {
  id: string;
  titulo: string;
  contenido: string;
  videoUrl?: string;
  orden?: number;
  duracionMin?: number;
  courseId: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Inscripcion {
  id: string;
  courseId: string;
  /** Coincide con el campo "studentId" del modelo Enrollment en Prisma */
  studentId: string;
  /**
   * Relación "student" del modelo Enrollment (Prisma).
   * En el JSON de respuesta el backend devuelve este campo como "student".
   */
  student?: Pick<Usuario, "id" | "nombre" | "email">;
  /**
   * Relación "course" del modelo Enrollment (Prisma).
   * En el JSON de respuesta el backend devuelve este campo como "course".
   */
  course?: Pick<Curso, "id" | "titulo" | "imagen">;
  estado: EstadoInscripcion;
  porcentajeAvance: number;
  fechaInscripcion?: string;
  fechaCompletado?: string;
  progresos?: LeccionProgreso[];
  createdAt?: string;
}

export interface LeccionProgreso {
  id: string;
  enrollmentId: string;
  lessonId: string;
  completado: boolean;
  fechaCompletado?: string;
}

export interface AuthResponse {
  token: string;
  user: Usuario;
}

export interface ApiError {
  message: string;
  errors?: { msg: string; param?: string }[];
}

// Etiquetas amigables para los enums del backend
export const NIVEL_LABELS: Record<NivelCurso, string> = {
  BASICO: "Básico",
  INTERMEDIO: "Intermedio",
  AVANZADO: "Avanzado",
};

export const ESTADO_INSCRIPCION_LABELS: Record<EstadoInscripcion, string> = {
  ACTIVO: "Activo",
  COMPLETADO: "Completado",
  CANCELADO: "Cancelado",
};
