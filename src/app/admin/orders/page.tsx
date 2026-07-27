import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Select, Input } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { OrderStatusBadge } from "@/components/store/status-badges";
import { prisma } from "@/lib/db";
import { formatDate, formatPKR } from "@/lib/utils";
import type { Prisma, OrderStatus } from "@prisma/client";

export const metadata: Metadata = { title: "Orders" };

type SearchParams = { status?: string; q?: string; from?: string; to?: string };

const STATUSES: OrderStatus[] = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"];

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { status, q, from, to } = await searchParams;

  const where: Prisma.OrderWhereInput = {};
  if (status) where.status = status as OrderStatus;
  if (q) {
    where.OR = [
      { orderNumber: { contains: q, mode: "insensitive" } },
      { customerName: { contains: q, mode: "insensitive" } },
      { email: { contains: q, mode: "insensitive" } },
    ];
  }
  if (from || to) {
    where.createdAt = {
      ...(from ? { gte: new Date(from) } : {}),
      ...(to ? { lte: new Date(`${to}T23:59:59`) } : {}),
    };
  }

  const orders = await prisma.order.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-foreground">Orders</h1>

      <Card>
        <form className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-4">
          <Input name="q" placeholder="Search order #, name, email" defaultValue={q} />
          <Select name="status" defaultValue={status ?? ""}>
            <option value="">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
          <Input type="date" name="from" defaultValue={from} />
          <div className="flex gap-2">
            <Input type="date" name="to" defaultValue={to} />
            <Button type="submit">Filter</Button>
          </div>
        </form>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm admin-table">
            <thead className="border-b border-border bg-background text-left text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-5 py-3">Order</th>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Total</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {orders.map((order) => (
                <tr key={order.id}>
                  <td className="px-5 py-3 font-mono text-xs font-medium text-foreground">{order.orderNumber}</td>
                  <td className="px-5 py-3">
                    <p className="font-medium text-foreground">{order.customerName}</p>
                    <p className="text-xs text-muted">{order.email}</p>
                  </td>
                  <td className="px-5 py-3 text-muted">{formatDate(order.createdAt)}</td>
                  <td className="px-5 py-3 text-foreground">{formatPKR(order.total.toNumber())}</td>
                  <td className="px-5 py-3">
                    <OrderStatusBadge status={order.status} />
                  </td>
                  <td className="px-5 py-3 text-right">
                    <Link href={`/admin/orders/${order.id}`} className="text-sm font-medium text-accent hover:underline">
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {orders.length === 0 && <p className="py-8 text-center text-sm text-muted">No orders match your filters.</p>}
      </Card>
    </div>
  );
}
