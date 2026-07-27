import Link from "next/link";
import { cn } from "@/lib/utils";

export function Pagination({
  page,
  totalPages,
  buildHref,
}: {
  page: number;
  totalPages: number;
  buildHref: (page: number) => string;
}) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1
  );

  return (
    <nav className="mt-10 flex items-center justify-center gap-1" aria-label="Pagination">
      <Link
        href={buildHref(Math.max(1, page - 1))}
        aria-disabled={page === 1}
        className={cn(
          "flex h-9 items-center rounded-[var(--radius-card)] border border-border px-3 text-sm",
          page === 1 ? "pointer-events-none opacity-40" : "hover:bg-white/8"
        )}
      >
        Previous
      </Link>

      {pages.map((p, i) => (
        <span key={p} className="flex items-center">
          {i > 0 && pages[i - 1] !== p - 1 && <span className="px-1 text-muted">…</span>}
          <Link
            href={buildHref(p)}
            className={cn(
              "flex h-9 min-w-9 items-center justify-center rounded-[var(--radius-card)] px-3 text-sm",
              p === page ? "bg-accent text-accent-foreground" : "hover:bg-white/8"
            )}
          >
            {p}
          </Link>
        </span>
      ))}

      <Link
        href={buildHref(Math.min(totalPages, page + 1))}
        aria-disabled={page === totalPages}
        className={cn(
          "flex h-9 items-center rounded-[var(--radius-card)] border border-border px-3 text-sm",
          page === totalPages ? "pointer-events-none opacity-40" : "hover:bg-white/8"
        )}
      >
        Next
      </Link>
    </nav>
  );
}
