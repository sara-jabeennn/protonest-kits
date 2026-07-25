import type { Metadata } from "next";
import Link from "next/link";
import { PackageOpen } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ButtonLink } from "@/components/ui/button";
import { OrderStatusBadge } from "@/components/store/status-badges";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatDate, formatPKR } from "@/lib/utils";

export const metadata: Metadata = { title: "Order History" };

export default async function OrderHistoryPage() {
  const user = await requireUser();

  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: { items: true },
  });

  if (orders.length === 0) {
    return (
      <EmptyState
        icon={<PackageOpen className="h-10 w-10" />}
        title="No orders yet"
        description="Once you place an order, it will show up here."
        action={<ButtonLink href="/products">Start shopping</ButtonLink>}
      />
    );
  }

  return (
    <Card>
      <CardContent className="divide-y divide-border p-0 px-5">
        {orders.map((order) => (
          <Link
            key={order.id}
            href={`/account/orders/${order.orderNumber}`}
            className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="font-medium text-foreground">{order.orderNumber}</p>
              <p className="text-sm text-muted">
                {formatDate(order.createdAt)} · {order.items.length} item(s)
              </p>
            </div>
            <div className="flex items-center gap-4">
              <span className="font-semibold text-foreground">{formatPKR(order.total.toNumber())}</span>
              <OrderStatusBadge status={order.status} />
            </div>
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}
