import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";

const tones = {
  neutral: "bg-white/6 text-muted ring-1 ring-inset ring-white/10",
  success: "bg-success-bg text-success ring-1 ring-inset ring-success/25",
  warning: "bg-warning-bg text-warning ring-1 ring-inset ring-warning/25",
  danger: "bg-danger-bg text-danger ring-1 ring-inset ring-danger/25",
  accent: "bg-accent-soft text-accent ring-1 ring-inset ring-accent/30",
};

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: keyof typeof tones;
};

export function Badge({ className, tone = "neutral", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold tracking-wide",
        tones[tone],
        className
      )}
      {...props}
    />
  );
}
