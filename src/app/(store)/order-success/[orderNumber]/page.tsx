import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Card, CardContent } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatPKR, formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Order Confirmed" };

type Props = { params: Promise<{ orderNumber: string }> };

export default async function OrderSuccessPage({ params }: Props) {
  const { orderNumber } = await params;
  const user = await requireUser();

  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: { items: true },
  });

  if (!order || order.userId !== user.id) notFound();

  return (
    <Container className="py-14">
      <div className="mx-auto max-w-2xl text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success-bg text-success">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <h1 className="mt-6 text-3xl font-bold text-foreground">Order confirmed!</h1>
        <p className="mt-2 text-muted">
          Thank you, {order.customerName}. Your order has been placed and will be paid via Cash
          on Delivery.
        </p>
      </div>

      <Card className="mx-auto mt-10 max-w-2xl">
        <CardContent className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-sm text-muted">Order number</p>
              <p className="font-mono text-lg font-semibold text-foreground">{order.orderNumber}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted">Placed on</p>
              <p className="font-medium text-foreground">{formatDateTime(order.createdAt)}</p>
            </div>
          </div>

          <ul className="divide-y divide-border border-y border-border">
            {order.items.map((item) => (
              <li key={item.id} className="flex justify-between py-3 text-sm">
                <span className="text-foreground">
                  {item.productName} × {item.quantity}
                </span>
                <span className="font-medium text-foreground">{formatPKR(item.lineTotal.toNumber())}</span>
              </li>
            ))}
          </ul>

          <div className="flex flex-col gap-2 text-sm">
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

          <div className="rounded-[var(--radius-card)] bg-background p-4 text-sm text-muted">
            Delivering to {order.addressLine}, {order.city}, {order.province}
            {order.postalCode ? ` ${order.postalCode}` : ""}
          </div>
        </CardContent>
      </Card>

      <div className="mx-auto mt-8 flex max-w-2xl flex-col gap-3 sm:flex-row">
        <ButtonLink href={`/account/orders/${order.orderNumber}`} className="flex-1">
          View order details
        </ButtonLink>
        <ButtonLink href="/products" variant="outline" className="flex-1">
          Continue shopping
        </ButtonLink>
      </div>
    </Container>
  );
}
