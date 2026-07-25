import { Badge } from "@/components/ui/badge";
import { DIFFICULTY_LABELS, ORDER_STATUS_LABELS } from "@/lib/utils";
import type { OrderStatus } from "@prisma/client";

export function DifficultyBadge({ difficulty }: { difficulty: string }) {
  const tone = difficulty === "BEGINNER" ? "success" : difficulty === "INTERMEDIATE" ? "warning" : "accent";
  return <Badge tone={tone}>{DIFFICULTY_LABELS[difficulty] ?? difficulty}</Badge>;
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
