import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export function StatCard({
  label,
  value,
  icon: Icon,
  tone = "neutral",
}: {
  label: string;
  value: string;
  icon: LucideIcon;
  tone?: "neutral" | "warning" | "danger";
}) {
  const iconTone =
    tone === "warning"
      ? "bg-warning-bg text-warning ring-warning/25"
      : tone === "danger"
        ? "bg-danger-bg text-danger ring-danger/25"
        : "bg-accent-soft text-accent ring-accent/25";

  return (
    <Card className="transition-colors hover:border-border-strong">
      <CardContent className="flex items-center gap-4">
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ring-1 ring-inset ${iconTone}`}>
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="text-sm leading-snug text-muted">{label}</p>
          <p className="text-xl font-bold tracking-tight text-foreground">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}
