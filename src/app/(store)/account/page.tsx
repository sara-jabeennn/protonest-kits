import type { Metadata } from "next";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { ProfileForm } from "@/components/store/profile-form";
import { OrderStatusBadge } from "@/components/store/status-badges";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatDate, formatPKR } from "@/lib/utils";

export const metadata: Metadata = { title: "Account Overview" };

export default async function AccountOverviewPage() {
  const user = await requireUser();

  const recentOrders = await prisma.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 3,
  });

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardContent>
          <h2 className="text-lg font-semibold text-foreground">Profile</h2>
          <p className="mt-1 text-sm text-muted">{user.email}</p>
          <div className="mt-5">
            <ProfileForm name={user.name} phone={user.phone ?? ""} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground">Recent orders</h2>
            <Link href="/account/orders" className="text-sm font-medium text-accent hover:underline">
              View all
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p className="mt-4 text-sm text-muted">You haven&apos;t placed any orders yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-border">
              {recentOrders.map((order) => (
                <li key={order.id}>
                  <Link
                    href={`/account/orders/${order.orderNumber}`}
                    className="flex items-center justify-between py-3 text-sm hover:bg-black/5"
                  >
                    <div>
                      <p className="font-medium text-foreground">{order.orderNumber}</p>
                      <p className="text-muted">{formatDate(order.createdAt)}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-medium text-foreground">{formatPKR(order.total.toNumber())}</span>
                      <OrderStatusBadge status={order.status} />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
