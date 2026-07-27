import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { ORDER_STATUS_LABELS } from "@/lib/utils";
import type { OrderStatus } from "@prisma/client";

const FLOW: OrderStatus[] = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED"];

export function OrderStatusTimeline({ status }: { status: OrderStatus }) {
  if (status === "CANCELLED") {
    return (
      <div className="flex items-center gap-3 rounded-[var(--radius-card)] border border-danger/30 bg-danger-bg px-4 py-3 text-sm text-danger">
        <X className="h-5 w-5 shrink-0" />
        This order was cancelled and its inventory was restored.
      </div>
    );
  }

  const currentIndex = FLOW.indexOf(status);

  return (
    <ol className="flex flex-col gap-0 sm:flex-row sm:items-start">
      {FLOW.map((step, i) => {
        const done = i <= currentIndex;
        return (
          <li key={step} className="flex flex-1 items-center gap-3 sm:flex-col sm:items-stretch sm:gap-2">
            <div className="flex items-center gap-3 sm:flex-col sm:gap-2">
              <div
                className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-semibold",
                  done
                    ? "border-accent bg-accent text-accent-foreground shadow-[0_0_12px_-2px_var(--accent)]"
                    : "border-border text-muted"
                )}
              >
                {done ? <Check className="h-4 w-4" /> : i + 1}
              </div>
              {i < FLOW.length - 1 && (
                <div className={cn("h-8 w-0.5 sm:h-0.5 sm:w-full", done ? "bg-accent" : "bg-border")} />
              )}
            </div>
            <span className={cn("text-sm", done ? "font-medium text-foreground" : "text-muted")}>
              {ORDER_STATUS_LABELS[step]}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
