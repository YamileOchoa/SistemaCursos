export default function Spinner({ label = "Cargando..." }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-steel">
      <div className="h-9 w-9 animate-spin rounded-full border-[3px] border-mist border-t-deep" />
      <p className="text-sm">{label}</p>
    </div>
  );
}
