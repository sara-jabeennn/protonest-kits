import { cn } from "@/lib/utils";

export function Logo({ className, iconOnly = false }: { className?: string; iconOnly?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
        style={{
          background: "linear-gradient(155deg, var(--accent), #1b4fb8)",
          boxShadow: "0 0 0 1px color-mix(in srgb, var(--accent) 55%, transparent), 0 4px 14px -4px var(--accent)",
        }}
      >
        <svg viewBox="0 0 24 24" fill="none" className="h-4.5 w-4.5" aria-hidden>
          <path
            d="M3 13h4l2.5-7 4 14 2.5-7H21"
            stroke="var(--accent-foreground)"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      {!iconOnly && (
        <span className="text-lg font-bold tracking-tight text-foreground">
          Proto<span className="text-accent">Nest</span>
        </span>
      )}
    </span>
  );
}
