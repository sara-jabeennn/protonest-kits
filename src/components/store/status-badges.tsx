import { Badge } from "@/components/ui/badge";
import { DIFFICULTY_LABELS, ORDER_STATUS_LABELS } from "@/lib/utils";
import type { OrderStatus } from "@prisma/client";

export function DifficultyBadge({ difficulty }: { difficulty: string }) {
  return <Badge tone="neutral">{DIFFICULTY_LABELS[difficulty] ?? difficulty}</Badge>;
}

/** A borderless variant for use on the ivory image canvas of a product card. */
export function DifficultyChip({ difficulty, className }: { difficulty: string; className?: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border border-border-light-strong bg-image-canvas/90 px-2.5 py-1 text-[11px] font-medium uppercase tracking-wide text-dark-text-on-light backdrop-blur-sm ${className ?? ""}`}
    >
      {DIFFICULTY_LABELS[difficulty] ?? difficulty}
    </span>
  );
}

export function StockBadge({ buildableQuantity }: { buildableQuantity: number }) {
  if (buildableQuantity <= 0) {
    return <Badge tone="danger">Out of stock</Badge>;
  }
  if (buildableQuantity <= 3) {
    return <Badge tone="warning">Only {buildableQuantity} left</Badge>;
  }
  return <Badge tone="success">In stock</Badge>;
}

const ORDER_STATUS_TONES: Record<OrderStatus, "neutral" | "success" | "warning" | "danger" | "accent"> = {
  PENDING: "warning",
  CONFIRMED: "accent",
  PROCESSING: "accent",
  SHIPPED: "accent",
  DELIVERED: "success",
  CANCELLED: "danger",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <Badge tone={ORDER_STATUS_TONES[status]}>{ORDER_STATUS_LABELS[status]}</Badge>;
}
