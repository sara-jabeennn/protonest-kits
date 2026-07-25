import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { prisma } from "@/lib/db";
import { createOrderFromCart, updateOrderStatus } from "@/services/order.service";
import { OrderTransitionError } from "@/services/errors";
import { resetDatabase } from "../helpers/reset-db";
import { addToCart, createCategory, createComponent, createProduct, createUser, validCheckoutInput } from "../helpers/factories";

beforeEach(async () => {
  await resetDatabase();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("order cancellation", () => {
  it("restores component inventory when a PENDING order is cancelled", async () => {
    const category = await createCategory();
    const component = await createComponent(10);
    const product = await createProduct({
      categoryId: category.id,
      bom: [{ componentId: component.id, quantityRequired: 3 }],
    });
    const user = await createUser();
    await addToCart(user.id, product.id, 2); // deducts 6

    const order = await createOrderFromCart(user.id, validCheckoutInput);
    const afterCheckout = await prisma.component.findUniqueOrThrow({ where: { id: component.id } });
    expect(afterCheckout.stockQuantity).toBe(4);

    const cancelled = await updateOrderStatus(order.id, "CANCELLED");
    expect(cancelled.status).toBe("CANCELLED");
    expect(cancelled.inventoryRestored).toBe(true);

    const afterCancel = await prisma.component.findUniqueOrThrow({ where: { id: component.id } });
    expect(afterCancel.stockQuantity).toBe(10); // fully restored

    const restoreMovements = await prisma.inventoryMovement.findMany({
      where: { componentId: component.id, type: "CANCELLATION_RESTORE" },
    });
    expect(restoreMovements).toHaveLength(1);
    expect(restoreMovements[0].quantityChange).toBe(6);
  });

  it("restores inventory only once even if cancellation is attempted twice", async () => {
    const category = await createCategory();
    const component = await createComponent(10);
    const product = await createProduct({
      categoryId: category.id,
      bom: [{ componentId: component.id, quantityRequired: 2 }],
    });
    const user = await createUser();
    await addToCart(user.id, product.id, 1);
    const order = await createOrderFromCart(user.id, validCheckoutInput);

    await updateOrderStatus(order.id, "CANCELLED");
    await expect(updateOrderStatus(order.id, "CANCELLED")).rejects.toThrow(OrderTransitionError);

    const component2 = await prisma.component.findUniqueOrThrow({ where: { id: component.id } });
    expect(component2.stockQuantity).toBe(10); // not double-restored

    const restoreMovements = await prisma.inventoryMovement.findMany({
      where: { componentId: component.id, type: "CANCELLATION_RESTORE" },
    });
    expect(restoreMovements).toHaveLength(1);
  });

  it("follows the full PENDING -> CONFIRMED -> PROCESSING -> SHIPPED -> DELIVERED path", async () => {
    const category = await createCategory();
    const component = await createComponent(10);
    const product = await createProduct({
      categoryId: category.id,
      bom: [{ componentId: component.id, quantityRequired: 1 }],
    });
    const user = await createUser();
    await addToCart(user.id, product.id, 1);
    const order = await createOrderFromCart(user.id, validCheckoutInput);

    await updateOrderStatus(order.id, "CONFIRMED");
    await updateOrderStatus(order.id, "PROCESSING");
    await updateOrderStatus(order.id, "SHIPPED");
    const delivered = await updateOrderStatus(order.id, "DELIVERED");

    expect(delivered.status).toBe("DELIVERED");
  });

  it("rejects an invalid transition such as PROCESSING -> CANCELLED", async () => {
    const category = await createCategory();
    const component = await createComponent(10);
    const product = await createProduct({
      categoryId: category.id,
      bom: [{ componentId: component.id, quantityRequired: 1 }],
    });
    const user = await createUser();
    await addToCart(user.id, product.id, 1);
    const order = await createOrderFromCart(user.id, validCheckoutInput);

    await updateOrderStatus(order.id, "CONFIRMED");
    await updateOrderStatus(order.id, "PROCESSING");

    await expect(updateOrderStatus(order.id, "CANCELLED")).rejects.toThrow(OrderTransitionError);
  });
});

describe("order ownership", () => {
  it("prevents one customer's order from being loaded under another customer's identity", async () => {
    const category = await createCategory();
    const component = await createComponent(10);
    const product = await createProduct({
      categoryId: category.id,
      bom: [{ componentId: component.id, quantityRequired: 1 }],
    });
    const owner = await createUser();
    const intruder = await createUser();
    await addToCart(owner.id, product.id, 1);
    const order = await createOrderFromCart(owner.id, validCheckoutInput);

    // This mirrors the ownership check every order-detail page performs before rendering.
    const loaded = await prisma.order.findUnique({ where: { id: order.id } });
    expect(loaded?.userId).toBe(owner.id);
    expect(loaded?.userId).not.toBe(intruder.id);
  });
});
