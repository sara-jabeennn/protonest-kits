import "server-only";
import { prisma } from "@/lib/db";
import { getLowStockComponents } from "@/services/inventory.service";

export async function getDashboardStats() {
  const [
    revenueAgg,
    totalOrders,
    pendingOrders,
    totalCustomers,
    activeProducts,
    lowStockComponents,
    recentOrders,
    ordersByStatusRaw,
    topSellingRaw,
    revenueWindowOrders,
  ] = await Promise.all([
    prisma.order.aggregate({
      _sum: { total: true },
      where: { status: { not: "CANCELLED" } },
    }),
    prisma.order.count(),
    prisma.order.count({ where: { status: "PENDING" } }),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.product.count({ where: { isActive: true } }),
    getLowStockComponents(),
    prisma.order.findMany({
      take: 8,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        orderNumber: true,
        customerName: true,
        status: true,
        total: true,
        createdAt: true,
      },
    }),
    prisma.order.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.orderItem.groupBy({
      by: ["productId", "productName"],
      _sum: { quantity: true, lineTotal: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 5,
    }),
    prisma.order.findMany({
      where: {
        status: { not: "CANCELLED" },
        createdAt: { gte: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30) },
      },
      select: { createdAt: true, total: true },
    }),
  ]);

  const revenueByDay = new Map<string, number>();
  for (const order of revenueWindowOrders) {
    const key = order.createdAt.toISOString().slice(0, 10);
    revenueByDay.set(key, (revenueByDay.get(key) ?? 0) + order.total.toNumber());
  }
  const revenueOverTime = Array.from({ length: 30 }, (_, i) => {
    const date = new Date(Date.now() - 1000 * 60 * 60 * 24 * (29 - i));
    const key = date.toISOString().slice(0, 10);
    return { date: key, revenue: revenueByDay.get(key) ?? 0 };
  });

  const ordersByStatus = ordersByStatusRaw.map((row) => ({
    status: row.status,
    count: row._count._all,
  }));

  const topSellingProducts = topSellingRaw.map((row) => ({
    productId: row.productId,
    productName: row.productName,
    unitsSold: row._sum.quantity ?? 0,
    revenue: row._sum.lineTotal?.toNumber() ?? 0,
  }));

  return {
    totalRevenue: revenueAgg._sum.total?.toNumber() ?? 0,
    totalOrders,
    pendingOrders,
    totalCustomers,
    activeProducts,
    lowStockCount: lowStockComponents.length,
    recentOrders: recentOrders.map((o) => ({ ...o, total: o.total.toNumber() })),
    ordersByStatus,
    topSellingProducts,
    revenueOverTime,
  };
}
