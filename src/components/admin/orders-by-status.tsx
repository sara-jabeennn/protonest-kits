import { OrderStatusBadge } from "@/components/store/status-badges";
import type { OrderStatus } from "@prisma/client";

const ORDER = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"] as const;

const BAR_COLOR: Record<OrderStatus, string> = {
  PENDING: "#f5a524",
  CONFIRMED: "#2f7de8",
  PROCESSING: "#4c95ff",
  SHIPPED: "#22d3ee",
  DELIVERED: "#34d399",
  CANCELLED: "#f87171",
};

export function OrdersByStatus({ data }: { data: { status: OrderStatus; count: number }[] }) {
  const countByStatus = new Map(data.map((d) => [d.status, d.count]));
  const max = Math.max(1, ...data.map((d) => d.count));

  return (
    <div className="flex flex-col gap-3">
      {ORDER.map((status) => {
        const count = countByStatus.get(status) ?? 0;
        return (
          <div key={status} className="flex items-center gap-3">
            <div className="w-32 shrink-0">
              <OrderStatusBadge status={status} />
            </div>
            <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/8">
              <div
                className="h-full rounded-full"
                style={{ width: `${(count / max) * 100}%`, backgroundColor: BAR_COLOR[status] }}
              />
            </div>
            <span className="w-6 shrink-0 text-right text-sm font-medium text-foreground">{count}</span>
          </div>
        );
      })}
    </div>
  );
}
