import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { OrderStatusBadge } from "@/components/store/status-badges";
import { OrderStatusTimeline } from "@/components/store/order-status-timeline";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatDateTime, formatPKR } from "@/lib/utils";

type Props = { params: Promise<{ orderNumber: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { orderNumber } = await params;
  return { title: `Order ${orderNumber}` };
}

export default async function OrderDetailPage({ params }: Props) {
  const { orderNumber } = await params;
  const user = await requireUser();

  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: { items: true },
  });

  // Ownership check: a customer must never be able to view another customer's order.
  if (!order || order.userId !== user.id) notFound();

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardContent className="flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm text-muted">Order</p>
              <p className="font-mono text-lg font-semibold text-foreground">{order.orderNumber}</p>
              <p className="mt-1 text-sm text-muted">Placed {formatDateTime(order.createdAt)}</p>
            </div>
            <OrderStatusBadge status={order.status} />
          </div>

          <OrderStatusTimeline status={order.status} />
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <h2 className="text-lg font-semibold text-foreground">Items</h2>
          <ul className="mt-4 divide-y divide-border">
            {order.items.map((item) => (
              <li key={item.id} className="flex justify-between py-3 text-sm">
                <div>
                  <p className="font-medium text-foreground">{item.productName}</p>
                  <p className="text-muted">
                    {formatPKR(item.unitPrice.toNumber())} × {item.quantity}
                  </p>
                </div>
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

      <Card>
        <CardContent>
          <h2 className="text-lg font-semibold text-foreground">Shipping details</h2>
          <dl className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-muted">Recipient</dt>
              <dd className="font-medium text-foreground">{order.customerName}</dd>
            </div>
            <div>
              <dt className="text-muted">Phone</dt>
              <dd className="font-medium text-foreground">{order.phone}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-muted">Address</dt>
              <dd className="font-medium text-foreground">
                {order.addressLine}, {order.city}, {order.province}
                {order.postalCode ? ` ${order.postalCode}` : ""}
              </dd>
            </div>
            {order.notes && (
              <div className="sm:col-span-2">
                <dt className="text-muted">Notes</dt>
                <dd className="font-medium text-foreground">{order.notes}</dd>
              </div>
            )}
          </dl>
        </CardContent>
      </Card>
    </div>
  );
}
