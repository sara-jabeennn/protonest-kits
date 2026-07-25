import { OrderStatusBadge } from "@/components/store/status-badges";
import type { OrderStatus } from "@prisma/client";

const ORDER = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"] as const;

const BAR_COLOR: Record<OrderStatus, string> = {
  PENDING: "#b4650a",
  CONFIRMED: "#1e4fd8",
  PROCESSING: "#1e4fd8",
  SHIPPED: "#1e4fd8",
  DELIVERED: "#157a4a",
  CANCELLED: "#c02626",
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
            <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-black/5">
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
