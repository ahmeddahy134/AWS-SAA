import type { LucideIcon } from "lucide-react";

export function StatCard({
  label,
  value,
  icon: Icon,
  accent = "brand",
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
  accent?: "brand" | "success" | "danger" | "warning";
}) {
  const accentClass: Record<string, string> = {
    brand: "text-brand-500 bg-brand-500/10",
    success: "text-success bg-success/10",
    danger: "text-danger bg-danger/10",
    warning: "text-warning bg-warning/10",
  };
  return (
    <div className="card rounded-2xl p-5 flex items-center gap-4">
      <div className={`h-11 w-11 rounded-xl flex items-center justify-center ${accentClass[accent]}`}>
        <Icon size={20} />
      </div>
      <div>
        <p className="text-2xl font-bold leading-none">{value}</p>
        <p className="text-xs text-[rgb(var(--text-muted))] mt-1">{label}</p>
      </div>
    </div>
  );
}
