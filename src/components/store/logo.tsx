import { cn } from "@/lib/utils";

export function Logo({ className, iconOnly = false }: { className?: string; iconOnly?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-accent">
        <svg viewBox="0 0 24 24" fill="none" className="h-4.5 w-4.5" aria-hidden>
          <path
            d="M3 13h4l2.5-7 4 14 2.5-7H21"
            stroke="var(--accent-foreground)"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      {!iconOnly && (
        <span className="text-lg font-semibold tracking-tight text-foreground">
          Proto<span className="text-accent">Nest</span>
        </span>
      )}
    </span>
  );
}
