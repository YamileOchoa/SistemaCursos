export default function ProgressBar({ value }: { value: number }) {
  const pct = Math.min(100, Math.max(0, Math.round(value || 0)));
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-xs font-medium text-deep">
        <span>Avance</span>
        <span>{pct}%</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-mist/60">
        <div
          className="h-full rounded-full bg-steel transition-all duration-500"
          style={{ width: `${pct}%` }}
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>
    </div>
  );
}
