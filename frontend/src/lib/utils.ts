export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

export function formatDate(value?: string) {
  if (!value) return "";
  try {
    return new Intl.DateTimeFormat("es-PE", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(value));
  } catch {
    return value;
  }
}

export const ROLE_LABELS: Record<string, string> = {
  administrador: "Administrador",
  docente: "Docente",
  estudiante: "Estudiante",
};

export function roleLabel(rol?: string) {
  if (!rol) return "";
  return ROLE_LABELS[rol] ?? rol;
}

export function roleHome(rol?: string) {
  switch (rol) {
    case "administrador":
      return "/dashboard/admin";
    case "docente":
      return "/dashboard/docente";
    case "estudiante":
      return "/dashboard/estudiante";
    default:
      return "/";
  }
}
