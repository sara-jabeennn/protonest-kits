import { prisma } from "@/lib/db";
import { Prisma } from "@prisma/client";
import type { OrderStatus } from "@prisma/client";
import { calculateShippingFee, generateOrderNumber } from "@/lib/utils";
import { CheckoutError, OrderTransitionError } from "@/services/errors";
import { isValidOrderTransition } from "@/lib/validations/order";
import {
  deductComponentsForOrder,
  getCombinedComponentRequirements,
  restoreComponentsForCancelledOrder,
  validateComponentAvailability,
} from "@/services/inventory.service";
import type { CheckoutInput } from "@/lib/validations/checkout";

async function generateUniqueOrderNumber(tx: Prisma.TransactionClient): Promise<string> {
  for (let attempt = 0; attempt < 5; attempt++) {
    const candidate = generateOrderNumber();
    const existing = await tx.order.findUnique({
      where: { orderNumber: candidate },
      select: { id: true },
    });
    if (!existing) return candidate;
  }
  throw new Error("Could not generate a unique order number, please retry.");
}

/**
 * The most important backend operation in the app: validates the customer's cart against
 * live, shared component inventory and atomically creates the order while deducting stock.
 * Everything happens inside a single Prisma transaction so a failure at any step (inactive
 * product, insufficient stock, concurrent checkout racing the same components) rolls back
 * every change — no partial orders, no partial deductions.
 */
export async function createOrderFromCart(userId: string, input: CheckoutInput) {
  return prisma.$transaction(async (tx) => {
    const cart = await tx.cart.findUnique({
      where: { userId },
      include: { items: { include: { product: true } } },
    });

    if (!cart || cart.items.length === 0) {
      throw new CheckoutError("Your cart is empty.");
    }

    const inactiveItems = cart.items.filter((item) => !item.product.isActive);
    if (inactiveItems.length > 0) {
      throw new CheckoutError(
        `The following items are no longer available: ${inactiveItems
          .map((i) => i.product.name)
          .join(", ")}. Please remove them from your cart.`
      );
    }

    // Prices are always recalculated from the current product record — never trust the client.
    const orderItemsData = cart.items.map((item) => {
      const unitPrice = item.product.price;
      const lineTotal = unitPrice.mul(item.quantity);
      return {
        productId: item.product.id,
        productName: item.product.name,
        productSku: item.product.sku,
        unitPrice,
        quantity: item.quantity,
        lineTotal,
      };
    });

    const subtotal = orderItemsData.reduce(
      (sum, item) => sum.add(item.lineTotal),
      new Prisma.Decimal(0)
    );
    const shippingFee = new Prisma.Decimal(calculateShippingFee(subtotal.toNumber()));
    const total = subtotal.add(shippingFee);

    const requirements = await getCombinedComponentRequirements(
      cart.items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
      tx
    );

    const availability = await validateComponentAvailability(requirements, tx);
    if (!availability.valid) {
      throw new CheckoutError(
        `Insufficient stock for: ${availability.shortfalls
          .map((s) => `${s.componentName} (need ${s.required}, have ${s.available})`)
          .join(", ")}. Please adjust your cart.`
      );
    }

    const orderNumber = await generateUniqueOrderNumber(tx);

    const order = await tx.order.create({
      data: {
        orderNumber,
        userId,
        status: "PENDING",
        customerName: input.customerName,
        email: input.email,
        phone: input.phone,
        addressLine: input.addressLine,
        city: input.city,
        province: input.province,
        postalCode: input.postalCode || null,
        notes: input.notes || null,
        subtotal,
        shippingFee,
        total,
        paymentMethod: "CASH_ON_DELIVERY",
      },
    });

    // BOM lookups for per-order-item component snapshots (OrderItemComponent),
    // used later for reliable, exact cancellation/restoration.
    const bomRows = await tx.productComponent.findMany({
      where: { productId: { in: cart.items.map((i) => i.productId) } },
      select: {
        productId: true,
        quantityRequired: true,
        component: { select: { id: true, name: true } },
      },
    });
    const bomByProduct = new Map<string, typeof bomRows>();
    for (const row of bomRows) {
      const existing = bomByProduct.get(row.productId);
      if (existing) existing.push(row);
      else bomByProduct.set(row.productId, [row]);
    }

    for (const itemData of orderItemsData) {
      const orderItem = await tx.orderItem.create({
        data: { orderId: order.id, ...itemData },
      });

      const productBom = bomByProduct.get(itemData.productId) ?? [];
      for (const bomRow of productBom) {
        await tx.orderItemComponent.create({
          data: {
            orderItemId: orderItem.id,
            componentId: bomRow.component.id,
            componentName: bomRow.component.name,
            quantityUsed: bomRow.quantityRequired * itemData.quantity,
          },
        });
      }
    }

    await deductComponentsForOrder(requirements, order.id, tx);

    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

    return order;
  });
}

/** Validates and applies an order status transition. Cancellation restores inventory exactly once. */
export async function updateOrderStatus(orderId: string, nextStatus: OrderStatus) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id: orderId } });
    if (!order) throw new OrderTransitionError("Order not found.");

    if (!isValidOrderTransition(order.status, nextStatus)) {
      throw new OrderTransitionError(
        `Cannot move an order from ${order.status} to ${nextStatus}.`
      );
    }

    if (nextStatus === "CANCELLED") {
      // Atomically claim the restoration so a concurrent duplicate cancel request can't
      // restore stock twice.
      const claim = await tx.order.updateMany({
        where: { id: orderId, inventoryRestored: false },
        data: { status: "CANCELLED", inventoryRestored: true },
      });
      if (claim.count === 0) {
        throw new OrderTransitionError("This order's inventory has already been restored.");
      }
      await restoreComponentsForCancelledOrder(orderId, tx);
      return tx.order.findUniqueOrThrow({ where: { id: orderId } });
    }

    return tx.order.update({ where: { id: orderId }, data: { status: nextStatus } });
  });
}
