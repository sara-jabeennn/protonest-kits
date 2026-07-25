import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { OrderStatusBadge } from "@/components/store/status-badges";
import { OrderStatusForm } from "@/components/admin/order-status-form";
import { prisma } from "@/lib/db";
import { formatDateTime, formatPKR } from "@/lib/utils";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const order = await prisma.order.findUnique({ where: { id }, select: { orderNumber: true } });
  return { title: order ? `Order ${order.orderNumber}` : "Order" };
}

export default async function AdminOrderDetailPage({ params }: Props) {
  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true, user: true },
  });

  if (!order) notFound();

  return (
    <div className="flex flex-col gap-6">
      <Link href="/admin/orders" className="flex items-center gap-2 text-sm text-muted hover:text-foreground">
        <ArrowLeft className="h-4 w-4" />
        Back to orders
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-mono text-2xl font-bold text-foreground">{order.orderNumber}</h1>
          <p className="mt-1 text-sm text-muted">Placed {formatDateTime(order.createdAt)}</p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      <Card>
        <CardContent>
          <CardTitle>Update status</CardTitle>
          <div className="mt-4">
            <OrderStatusForm orderId={order.id} status={order.status} />
          </div>
          {order.status === "CANCELLED" && (
            <p className="mt-3 text-sm text-muted">
              Inventory was {order.inventoryRestored ? "restored" : "not restored"} for this cancellation.
            </p>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardContent>
            <CardTitle>Customer &amp; shipping</CardTitle>
            <dl className="mt-4 grid grid-cols-1 gap-3 text-sm">
              <div>
                <dt className="text-muted">Customer</dt>
                <dd className="font-medium text-foreground">
                  {order.customerName} ({order.user.email})
                </dd>
              </div>
              <div>
                <dt className="text-muted">Phone</dt>
                <dd className="font-medium text-foreground">{order.phone}</dd>
              </div>
              <div>
                <dt className="text-muted">Address</dt>
                <dd className="font-medium text-foreground">
                  {order.addressLine}, {order.city}, {order.province}
                  {order.postalCode ? ` ${order.postalCode}` : ""}
                </dd>
              </div>
              {order.notes && (
                <div>
                  <dt className="text-muted">Notes</dt>
                  <dd className="font-medium text-foreground">{order.notes}</dd>
                </div>
              )}
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <CardTitle>Items &amp; totals</CardTitle>
            <ul className="mt-4 divide-y divide-border">
              {order.items.map((item) => (
                <li key={item.id} className="flex justify-between py-2 text-sm">
                  <span className="text-foreground">
                    {item.productName} × {item.quantity}
                  </span>
                  <span className="font-medium text-foreground">{formatPKR(item.lineTotal.toNumber())}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-col gap-2 border-t border-border pt-4 text-sm">
              <div className="flex justify-between">
                <span className="text-muted">Subtotal</span>
                <span className="text-foreground">{formatPKR(order.subtotal.toNumber())}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Shipping</span>
                <span className="text-foreground">{formatPKR(order.shippingFee.toNumber())}</span>
              </div>
              <div className="flex justify-between text-base font-semibold">
                <span>Total</span>
                <span>{formatPKR(order.total.toNumber())}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
