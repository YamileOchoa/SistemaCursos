import Cookies from "js-cookie";
import type {
  AuthResponse,
  Curso,
  Inscripcion,
  Leccion,
  Rol,
  Usuario,
} from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export const TOKEN_COOKIE = "lms_token";
export const ROLE_COOKIE = "lms_role";

export class ApiRequestError extends Error {
  status: number;
  errors?: { msg: string; param?: string }[];
  constructor(
    message: string,
    status: number,
    errors?: { msg: string; param?: string }[],
  ) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

interface RequestOptions extends RequestInit {
  auth?: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// Tipos internos que representan la respuesta RAW del backend
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Respuesta real de POST /api/auth/login y POST /api/auth/register.
 *
 * El backend devuelve un objeto PLANO dentro de `data`:
 *   { id, nombre, email, rol, token }
 *
 * No existe ningún campo "user" anidado.
 * El campo "rol" viene en MAYÚSCULAS desde Prisma (ej. "DOCENTE").
 */
interface BackendAuthData {
  id: string;
  nombre: string;
  email: string;
  rol: string; // "ADMINISTRADOR" | "DOCENTE" | "ESTUDIANTE"
  token: string;
  avatar?: string;
  activo?: boolean;
  createdAt?: string;
}

/**
 * Respuesta real de GET /api/auth/me.
 * El backend devuelve los campos del usuario directamente en `data`.
 * El campo "rol" viene en MAYÚSCULAS desde Prisma.
 */
interface BackendUsuarioData {
  id: string;
  nombre: string;
  email: string;
  rol: string; // "ADMINISTRADOR" | "DOCENTE" | "ESTUDIANTE"
  avatar?: string;
  activo?: boolean;
  createdAt?: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Helpers de normalización
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Convierte el rol de mayúsculas (backend/Prisma) a minúsculas (frontend).
 * "ADMINISTRADOR" → "administrador"
 * "DOCENTE"       → "docente"
 * "ESTUDIANTE"    → "estudiante"
 */
function normalizeRol(rol: string): Rol {
  return rol.toLowerCase() as Rol;
}

/**
 * Convierte BackendUsuarioData (rol en mayúsculas) al tipo Usuario del frontend
 * (rol en minúsculas).
 */
function toUsuario(raw: BackendUsuarioData): Usuario {
  return {
    id: raw.id,
    nombre: raw.nombre,
    email: raw.email,
    rol: normalizeRol(raw.rol),
    avatar: raw.avatar,
    activo: raw.activo,
    createdAt: raw.createdAt,
  };
}

/**
 * Convierte la respuesta plana de los endpoints de auth del backend
 * al formato AuthResponse { token, user } que usa el frontend.
 *
 * El backend devuelve: { id, nombre, email, rol, token }
 * El frontend espera:  { token: string; user: Usuario }
 */
function toAuthResponse(raw: BackendAuthData): AuthResponse {
  const user: Usuario = {
    id: raw.id,
    nombre: raw.nombre,
    email: raw.email,
    rol: normalizeRol(raw.rol),
    avatar: raw.avatar,
    activo: raw.activo,
    createdAt: raw.createdAt,
  };
  return { token: raw.token, user };
}

// ─────────────────────────────────────────────────────────────────────────────
// Cliente HTTP genérico
// ─────────────────────────────────────────────────────────────────────────────

async function request<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { auth = true, headers, ...rest } = options;
  const token = auth ? Cookies.get(TOKEN_COOKIE) : undefined;

  const res = await fetch(`${API_URL}${path}`, {
    ...rest,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    cache: "no-store",
  });

  let body: any = null;
  const text = await res.text();
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = null;
    }
  }

  if (!res.ok) {
    const message =
      body?.message || body?.error || "Ocurrió un error inesperado";
    throw new ApiRequestError(message, res.status, body?.errors);
  }

  // El backend envuelve siempre las respuestas en { success, data }.
  // Extraemos body.data si existe, de lo contrario usamos body directamente.
  return (body?.data ?? body) as T;
}

// ─────────────────────────────────────────────────────────────────────────────
// AUTH
// ─────────────────────────────────────────────────────────────────────────────

/**
 * POST /api/auth/login
 *
 * El backend responde con la forma PLANA:
 *   { success: true, data: { id, nombre, email, rol, token } }
 *
 * Esta función extrae body.data (= BackendAuthData) y lo convierte
 * a AuthResponse { token, user: Usuario } con el rol normalizado.
 */
export async function login(
  email: string,
  password: string,
): Promise<AuthResponse> {
  const raw = await request<BackendAuthData>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
    auth: false,
  });
  return toAuthResponse(raw);
}

/**
 * POST /api/auth/register
 *
 * Misma forma de respuesta que /login.
 */
export async function register(payload: {
  nombre: string;
  email: string;
  password: string;
  rol: "docente" | "estudiante";
}): Promise<AuthResponse> {
  const raw = await request<BackendAuthData>("/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
    auth: false,
  });
  return toAuthResponse(raw);
}

/**
 * GET /api/auth/me
 *
 * El backend responde con:
 *   { success: true, data: { id, nombre, email, rol, avatar, activo, createdAt } }
 *
 * El rol viene en mayúsculas; lo normalizamos.
 */
export async function getMe(): Promise<Usuario> {
  const raw = await request<BackendUsuarioData>("/auth/me");
  return toUsuario(raw);
}

/**
 * PUT /api/auth/me
 * El backend solo acepta "nombre" y "avatar"; el email NO puede cambiarse.
 */
export async function updateMe(payload: {
  nombre?: string;
  avatar?: string;
  password?: string;
}): Promise<Usuario> {
  const raw = await request<BackendUsuarioData>("/auth/me", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
  return toUsuario(raw);
}

// ─────────────────────────────────────────────────────────────────────────────
// USERS (admin)
// ─────────────────────────────────────────────────────────────────────────────

export function listUsers(rol?: string) {
  const qs = rol ? `?rol=${encodeURIComponent(rol)}` : "";
  return request<Usuario[]>(`/users${qs}`);
}

export function getUser(id: string) {
  return request<Usuario>(`/users/${id}`);
}

export function updateUser(
  id: string,
  payload: Partial<Pick<Usuario, "rol" | "activo">>,
) {
  return request<Usuario>(`/users/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function deleteUser(id: string) {
  return request<void>(`/users/${id}`, { method: "DELETE" });
}

// ─────────────────────────────────────────────────────────────────────────────
// COURSES
// ─────────────────────────────────────────────────────────────────────────────

export function listCourses(params?: {
  search?: string;
  categoria?: string;
  nivel?: string;
  docenteId?: string;
}) {
  const query = new URLSearchParams();
  if (params?.search) query.set("search", params.search);
  if (params?.categoria) query.set("categoria", params.categoria);
  if (params?.nivel) query.set("nivel", params.nivel);
  if (params?.docenteId) query.set("docenteId", params.docenteId);
  const qs = query.toString() ? `?${query.toString()}` : "";
  return request<Curso[]>(`/courses${qs}`, { auth: false });
}

export function getCourse(id: string) {
  return request<Curso>(`/courses/${id}`, { auth: false });
}

export function createCourse(payload: Partial<Curso>) {
  return request<Curso>("/courses", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateCourse(id: string, payload: Partial<Curso>) {
  return request<Curso>(`/courses/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function deleteCourse(id: string) {
  return request<void>(`/courses/${id}`, { method: "DELETE" });
}

// ─────────────────────────────────────────────────────────────────────────────
// LESSONS
// ─────────────────────────────────────────────────────────────────────────────

export function listLessons(courseId: string) {
  return request<Leccion[]>(`/courses/${courseId}/lessons`, { auth: false });
}

export function getLesson(courseId: string, id: string) {
  return request<Leccion>(`/courses/${courseId}/lessons/${id}`, {
    auth: false,
  });
}

export function createLesson(courseId: string, payload: Partial<Leccion>) {
  return request<Leccion>(`/courses/${courseId}/lessons`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateLesson(
  courseId: string,
  id: string,
  payload: Partial<Leccion>,
) {
  return request<Leccion>(`/courses/${courseId}/lessons/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function deleteLesson(courseId: string, id: string) {
  return request<void>(`/courses/${courseId}/lessons/${id}`, {
    method: "DELETE",
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// ENROLLMENTS
// ─────────────────────────────────────────────────────────────────────────────

export function enroll(courseId: string) {
  return request<Inscripcion>("/enrollments", {
    method: "POST",
    body: JSON.stringify({ courseId }),
  });
}

export function listEnrollments(courseId?: string) {
  const qs = courseId ? `?courseId=${courseId}` : "";
  return request<Inscripcion[]>(`/enrollments${qs}`);
}

export function getEnrollment(id: string) {
  return request<Inscripcion>(`/enrollments/${id}`);
}

export function updateEnrollment(id: string, payload: { estado: string }) {
  return request<Inscripcion>(`/enrollments/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function markProgress(
  id: string,
  lessonId: string,
  completado: boolean,
) {
  return request<Inscripcion>(`/enrollments/${id}/progress`, {
    method: "POST",
    body: JSON.stringify({ lessonId, completado }),
  });
}
