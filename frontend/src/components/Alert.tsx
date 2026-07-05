import { cn } from "@/lib/utils";

interface AlertProps {
  type?: "error" | "success" | "info";
  children: React.ReactNode;
  className?: string;
}

export default function Alert({ type = "info", children, className }: AlertProps) {
  const styles = {
    error: "bg-red-50 text-red-700 border-red-200",
    success: "bg-emerald-50 text-emerald-700 border-emerald-200",
    info: "bg-mist/40 text-deep border-mist",
  };

  return (
    <div
      role="alert"
      className={cn("rounded-xl border px-4 py-3 text-sm", styles[type], className)}
    >
      {children}
    </div>
  );
}
