import type { Metadata } from "next";
import Link from "next/link";
import {
  DollarSign,
  ShoppingBag,
  Clock,
  Users,
  Package,
  AlertTriangle,
} from "lucide-react";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/admin/stat-card";
import { RevenueChart } from "@/components/admin/revenue-chart";
import { OrdersByStatus } from "@/components/admin/orders-by-status";
import { OrderStatusBadge } from "@/components/store/status-badges";
import { getDashboardStats } from "@/services/dashboard.service";
import { formatDate, formatPKR } from "@/lib/utils";

export const metadata: Metadata = { title: "Dashboard" };

export default async function AdminDashboardPage() {
  const stats = await getDashboardStats();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="mt-1 text-muted">Live overview of ProtoNest Kits sales and inventory.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Total revenue" value={formatPKR(stats.totalRevenue)} icon={DollarSign} />
        <StatCard label="Total orders" value={String(stats.totalOrders)} icon={ShoppingBag} />
        <StatCard label="Pending orders" value={String(stats.pendingOrders)} icon={Clock} tone={stats.pendingOrders > 0 ? "warning" : "neutral"} />
        <StatCard label="Customers" value={String(stats.totalCustomers)} icon={Users} />
        <StatCard label="Active products" value={String(stats.activeProducts)} icon={Package} />
        <StatCard
          label="Low-stock components"
          value={String(stats.lowStockCount)}
          icon={AlertTriangle}
          tone={stats.lowStockCount > 0 ? "danger" : "neutral"}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardContent>
            <CardTitle>Revenue — last 30 days</CardTitle>
            <div className="mt-4">
              <RevenueChart data={stats.revenueOverTime} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <CardTitle>Orders by status</CardTitle>
            <div className="mt-4">
              <OrdersByStatus data={stats.ordersByStatus} />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardContent>
            <div className="flex items-center justify-between">
              <CardTitle>Recent orders</CardTitle>
              <Link href="/admin/orders" className="text-sm font-medium text-accent hover:underline">
                View all
              </Link>
            </div>
            <ul className="mt-4 divide-y divide-border">
              {stats.recentOrders.map((order) => (
                <li key={order.id}>
                  <Link
                    href={`/admin/orders/${order.id}`}
                    className="flex items-center justify-between py-3 text-sm hover:bg-black/5"
                  >
                    <div>
                      <p className="font-medium text-foreground">{order.orderNumber}</p>
                      <p className="text-muted">
                        {order.customerName} · {formatDate(order.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-medium text-foreground">{formatPKR(order.total)}</span>
                      <OrderStatusBadge status={order.status} />
                    </div>
                  </Link>
                </li>
              ))}
              {stats.recentOrders.length === 0 && (
                <p className="py-4 text-sm text-muted">No orders yet.</p>
              )}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <CardTitle>Top-selling products</CardTitle>
            <ul className="mt-4 divide-y divide-border">
              {stats.topSellingProducts.map((product) => (
                <li key={product.productId} className="flex items-center justify-between py-3 text-sm">
                  <span className="font-medium text-foreground">{product.productName}</span>
                  <span className="text-muted">{product.unitsSold} sold</span>
                </li>
              ))}
              {stats.topSellingProducts.length === 0 && (
                <p className="py-4 text-sm text-muted">No sales data yet.</p>
              )}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
