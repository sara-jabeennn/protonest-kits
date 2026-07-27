import type { Metadata } from "next";
import { Card } from "@/components/ui/card";
import { prisma } from "@/lib/db";
import { formatDate, formatPKR } from "@/lib/utils";

export const metadata: Metadata = { title: "Customers" };

export default async function AdminCustomersPage() {
  const customers = await prisma.user.findMany({
    where: { role: "CUSTOMER" },
    orderBy: { createdAt: "desc" },
    include: {
      orders: {
        where: { status: { not: "CANCELLED" } },
        select: { total: true },
      },
      _count: { select: { orders: true } },
    },
  });

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-foreground">Customers</h1>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm admin-table">
            <thead className="border-b border-border bg-background text-left text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Email</th>
                <th className="px-5 py-3">Phone</th>
                <th className="px-5 py-3">Orders</th>
                <th className="px-5 py-3">Total spent</th>
                <th className="px-5 py-3">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {customers.map((customer) => {
                const totalSpent = customer.orders.reduce((sum, o) => sum + o.total.toNumber(), 0);
                return (
                  <tr key={customer.id}>
                    <td className="px-5 py-3 font-medium text-foreground">{customer.name}</td>
                    <td className="px-5 py-3 text-muted">{customer.email}</td>
                    <td className="px-5 py-3 text-muted">{customer.phone ?? "—"}</td>
                    <td className="px-5 py-3 text-foreground">{customer._count.orders}</td>
                    <td className="px-5 py-3 text-foreground">{formatPKR(totalSpent)}</td>
                    <td className="px-5 py-3 text-muted">{formatDate(customer.createdAt)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {customers.length === 0 && <p className="py-8 text-center text-sm text-muted">No customers yet.</p>}
      </Card>
    </div>
  );
}
