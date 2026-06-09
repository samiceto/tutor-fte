import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type Accent = "indigo" | "green" | "amber" | "sky" | "violet";

const ACCENTS: Record<Accent, { tile: string; icon: string }> = {
  indigo: { tile: "bg-indigo-50 text-indigo-700", icon: "text-indigo-600" },
  green: { tile: "bg-emerald-50 text-emerald-700", icon: "text-emerald-600" },
  amber: { tile: "bg-amber-50 text-amber-700", icon: "text-amber-600" },
  sky: { tile: "bg-sky-50 text-sky-700", icon: "text-sky-600" },
  violet: { tile: "bg-violet-50 text-violet-700", icon: "text-violet-600" },
};

interface StatCardProps {
  label: string;
  value: string | number;
  hint?: string;
  icon: LucideIcon;
  accent?: Accent;
}

export function StatCard({ label, value, hint, icon: Icon, accent = "indigo" }: StatCardProps) {
  const a = ACCENTS[accent];
  return (
    <div className="flex items-start gap-4 rounded-xl border border-border bg-card p-5 ring-1 ring-foreground/[0.03] transition-shadow hover:shadow-sm">
      <div className={cn("flex size-11 shrink-0 items-center justify-center rounded-lg", a.tile)}>
        <Icon className={cn("size-5", a.icon)} aria-hidden="true" />
      </div>
      <div className="min-w-0 space-y-0.5">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <p className="text-2xl font-semibold tracking-tight tabular-nums text-foreground">{value}</p>
        {hint && <p className="truncate text-xs text-muted-foreground">{hint}</p>}
      </div>
    </div>
  );
}
