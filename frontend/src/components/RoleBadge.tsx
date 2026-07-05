import { roleLabel } from "@/lib/utils";

const COLORS: Record<string, string> = {
  administrador: "bg-ink text-cloud",
  docente: "bg-deep text-cloud",
  estudiante: "bg-mist text-ink",
};

export default function RoleBadge({ rol }: { rol: string }) {
  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${COLORS[rol] ?? "bg-mist text-ink"}`}>
      {roleLabel(rol)}
    </span>
  );
}
