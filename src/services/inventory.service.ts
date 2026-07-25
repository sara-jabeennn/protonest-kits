import { prisma } from "@/lib/db";
import type { Prisma } from "@prisma/client";
import type {
  BuildableInfo,
  Bottleneck,
  CartLikeItem,
  ComponentRequirement,
  LowStockComponent,
} from "@/types/inventory";

type PrismaClientOrTx = typeof prisma | Prisma.TransactionClient;

type BomRow = {
  quantityRequired: number;
  component: { id: string; name: string; stockQuantity: number };
};

/**
 * Pure calculation: for every required component, `possible units = floor(stock / required)`.
 * The buildable quantity is the minimum across all components; the bottleneck is whichever
 * component yields that minimum (first one encountered on ties).
 */
export function computeBuildableFromRows(productId: string, rows: BomRow[]): BuildableInfo {
  if (rows.length === 0) {
    return { productId, buildableQuantity: 0, bottleneck: null };
  }

  let buildableQuantity = Infinity;
  let bottleneck: Bottleneck | null = null;

  for (const row of rows) {
    const possibleUnits = Math.floor(row.component.stockQuantity / row.quantityRequired);
    if (possibleUnits < buildableQuantity) {
      buildableQuantity = possibleUnits;
      bottleneck = {
        componentId: row.component.id,
        componentName: row.component.name,
        quantityRequired: row.quantityRequired,
        stockQuantity: row.component.stockQuantity,
        possibleUnits,
      };
    }
  }

  return { productId, buildableQuantity, bottleneck };
}

export async function getProductBuildableQuantity(productId: string): Promise<BuildableInfo> {
  const rows = await prisma.productComponent.findMany({
    where: { productId },
    select: {
      quantityRequired: true,
      component: { select: { id: true, name: true, stockQuantity: true } },
    },
  });
  return computeBuildableFromRows(productId, rows);
}

/** Grouped single-query lookup to avoid N+1s when rendering a list of products. */
export async function getProductsBuildableQuantities(
  productIds: string[]
): Promise<Map<string, BuildableInfo>> {
  if (productIds.length === 0) return new Map();

  const rows = await prisma.productComponent.findMany({
    where: { productId: { in: productIds } },
    select: {
      productId: true,
      quantityRequired: true,
      component: { select: { id: true, name: true, stockQuantity: true } },
    },
  });

  const byProduct = new Map<string, BomRow[]>();
  for (const row of rows) {
    const existing = byProduct.get(row.productId);
    if (existing) {
      existing.push(row);
    } else {
      byProduct.set(row.productId, [row]);
    }
  }

  const result = new Map<string, BuildableInfo>();
  for (const productId of productIds) {
    result.set(productId, computeBuildableFromRows(productId, byProduct.get(productId) ?? []));
  }
  return result;
}

export async function getProductBottleneck(productId: string): Promise<Bottleneck | null> {
  const info = await getProductBuildableQuantity(productId);
  return info.bottleneck;
}

/**
 * Combines BOM requirements across every line item in a cart/order, grouping by shared
 * component so a single Arduino Uno used by two different kits is validated/deducted once.
 */
export function combineComponentRequirements(
  lines: { quantityRequired: number; quantity: number; componentId: string; componentName: string }[]
): ComponentRequirement[] {
  const totals = new Map<string, ComponentRequirement>();

  for (const line of lines) {
    const totalNeeded = line.quantityRequired * line.quantity;
    const existing = totals.get(line.componentId);
    if (existing) {
      existing.quantityRequired += totalNeeded;
    } else {
      totals.set(line.componentId, {
        componentId: line.componentId,
        componentName: line.componentName,
        quantityRequired: totalNeeded,
      });
    }
  }

  return Array.from(totals.values());
}

export async function getCombinedComponentRequirements(
  cartItems: CartLikeItem[],
  client: PrismaClientOrTx = prisma
): Promise<ComponentRequirement[]> {
  if (cartItems.length === 0) return [];

  const productIds = cartItems.map((item) => item.productId);
  const bomRows = await client.productComponent.findMany({
    where: { productId: { in: productIds } },
    select: {
      productId: true,
      quantityRequired: true,
      component: { select: { id: true, name: true } },
    },
  });

  const quantityByProduct = new Map(cartItems.map((item) => [item.productId, item.quantity]));

  const lines = bomRows.map((row) => ({
    quantityRequired: row.quantityRequired,
    quantity: quantityByProduct.get(row.productId) ?? 0,
    componentId: row.component.id,
    componentName: row.component.name,
  }));

  return combineComponentRequirements(lines);
}

export type StockShortfall = {
  componentId: string;
  componentName: string;
  required: number;
  available: number;
};

export async function validateComponentAvailability(
  requirements: ComponentRequirement[],
  client: PrismaClientOrTx = prisma
): Promise<{ valid: boolean; shortfalls: StockShortfall[] }> {
  if (requirements.length === 0) return { valid: true, shortfalls: [] };

  const componentIds = requirements.map((r) => r.componentId);
  const components = await client.component.findMany({
    where: { id: { in: componentIds } },
    select: { id: true, name: true, stockQuantity: true },
  });
  const stockById = new Map(components.map((c) => [c.id, c]));

  const shortfalls: StockShortfall[] = [];
  for (const req of requirements) {
    const component = stockById.get(req.componentId);
    const available = component?.stockQuantity ?? 0;
    if (available < req.quantityRequired) {
      shortfalls.push({
        componentId: req.componentId,
        componentName: req.componentName,
        required: req.quantityRequired,
        available,
      });
    }
  }

  return { valid: shortfalls.length === 0, shortfalls };
}

export class InsufficientStockError extends Error {
  constructor(public shortfalls: StockShortfall[]) {
    super("Inventory changed before checkout could complete.");
    this.name = "InsufficientStockError";
  }
}

/**
 * Atomically decrements component stock for an order, guarding against negative stock and
 * concurrent checkouts via a conditional `WHERE stockQuantity >= required` update. Must run
 * inside the same transaction as order/order-item creation. Components are processed in a
 * stable id order to avoid lock-ordering deadlocks under concurrent checkouts.
 */
export async function deductComponentsForOrder(
  requirements: ComponentRequirement[],
  orderId: string,
  tx: Prisma.TransactionClient
): Promise<void> {
  const sorted = [...requirements].sort((a, b) => a.componentId.localeCompare(b.componentId));

  for (const req of sorted) {
    const updateResult = await tx.component.updateMany({
      where: { id: req.componentId, stockQuantity: { gte: req.quantityRequired } },
      data: { stockQuantity: { decrement: req.quantityRequired } },
    });

    if (updateResult.count === 0) {
      const component = await tx.component.findUnique({ where: { id: req.componentId } });
      throw new InsufficientStockError([
        {
          componentId: req.componentId,
          componentName: req.componentName,
          required: req.quantityRequired,
          available: component?.stockQuantity ?? 0,
        },
      ]);
    }

    const updated = await tx.component.findUniqueOrThrow({ where: { id: req.componentId } });
    const newQuantity = updated.stockQuantity;
    const previousQuantity = newQuantity + req.quantityRequired;

    await tx.inventoryMovement.create({
      data: {
        componentId: req.componentId,
        type: "ORDER_DEDUCTION",
        quantityChange: -req.quantityRequired,
        previousQuantity,
        newQuantity,
        orderId,
        note: `Deducted for order ${orderId}`,
      },
    });
  }
}

/**
 * Restores component stock for a cancelled order using the exact quantities recorded on
 * OrderItemComponent at order-creation time. The caller is responsible for atomically flipping
 * Order.inventoryRestored (false -> true) in the same transaction so restoration happens once.
 */
export async function restoreComponentsForCancelledOrder(
  orderId: string,
  tx: Prisma.TransactionClient
): Promise<void> {
  const consumedRows = await tx.orderItemComponent.findMany({
    where: { orderItem: { orderId } },
    select: { componentId: true, componentName: true, quantityUsed: true },
  });

  const totals = new Map<string, { componentName: string; quantityUsed: number }>();
  for (const row of consumedRows) {
    const existing = totals.get(row.componentId);
    if (existing) {
      existing.quantityUsed += row.quantityUsed;
    } else {
      totals.set(row.componentId, { componentName: row.componentName, quantityUsed: row.quantityUsed });
    }
  }

  const sortedEntries = Array.from(totals.entries()).sort(([a], [b]) => a.localeCompare(b));

  for (const [componentId, { quantityUsed }] of sortedEntries) {
    await tx.component.update({
      where: { id: componentId },
      data: { stockQuantity: { increment: quantityUsed } },
    });

    const updated = await tx.component.findUniqueOrThrow({ where: { id: componentId } });
    const newQuantity = updated.stockQuantity;
    const previousQuantity = newQuantity - quantityUsed;

    await tx.inventoryMovement.create({
      data: {
        componentId,
        type: "CANCELLATION_RESTORE",
        quantityChange: quantityUsed,
        previousQuantity,
        newQuantity,
        orderId,
        note: `Restored from cancelled order ${orderId}`,
      },
    });
  }
}

export async function getLowStockComponents(): Promise<LowStockComponent[]> {
  const components = await prisma.component.findMany({
    where: { isActive: true },
    select: {
      id: true,
      name: true,
      sku: true,
      stockQuantity: true,
      reorderLevel: true,
      unit: true,
    },
  });

  const lowStock = components.filter((c) => c.stockQuantity <= c.reorderLevel);
  if (lowStock.length === 0) return [];

  const counts = await prisma.productComponent.groupBy({
    by: ["componentId"],
    where: { componentId: { in: lowStock.map((c) => c.id) } },
    _count: { productId: true },
  });
  const countByComponent = new Map(counts.map((c) => [c.componentId, c._count.productId]));

  return lowStock
    .map((c) => ({ ...c, affectedProductCount: countByComponent.get(c.id) ?? 0 }))
    .sort((a, b) => a.stockQuantity - b.stockQuantity);
}

export async function getAffectedProductsForComponent(componentId: string) {
  return prisma.productComponent.findMany({
    where: { componentId },
    select: {
      quantityRequired: true,
      product: {
        select: { id: true, name: true, slug: true, isActive: true },
      },
    },
  });
}
