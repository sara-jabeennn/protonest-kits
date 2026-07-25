import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { prisma } from "@/lib/db";
import { createOrderFromCart } from "@/services/order.service";
import { CheckoutError } from "@/services/errors";
import { resetDatabase } from "../helpers/reset-db";
import { addToCart, createCategory, createComponent, createProduct, createUser, validCheckoutInput } from "../helpers/factories";

beforeEach(async () => {
  await resetDatabase();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("createOrderFromCart", () => {
  it("succeeds and deducts inventory when enough component stock exists", async () => {
    const category = await createCategory();
    const component = await createComponent(10);
    const product = await createProduct({
      categoryId: category.id,
      price: 5000,
      bom: [{ componentId: component.id, quantityRequired: 2 }],
    });
    const user = await createUser();
    await addToCart(user.id, product.id, 3); // needs 3 * 2 = 6 units

    const order = await createOrderFromCart(user.id, validCheckoutInput);

    expect(order.status).toBe("PENDING");
    expect(order.subtotal.toNumber()).toBe(15000);

    const updatedComponent = await prisma.component.findUniqueOrThrow({ where: { id: component.id } });
    expect(updatedComponent.stockQuantity).toBe(4); // 10 - 6

    const movements = await prisma.inventoryMovement.findMany({ where: { componentId: component.id } });
    expect(movements).toHaveLength(1);
    expect(movements[0].type).toBe("ORDER_DEDUCTION");
    expect(movements[0].quantityChange).toBe(-6);

    const cart = await prisma.cart.findUniqueOrThrow({ where: { userId: user.id }, include: { items: true } });
    expect(cart.items).toHaveLength(0); // cart cleared
  });

  it("fails with a clear error and creates no order when stock is insufficient", async () => {
    const category = await createCategory();
    const component = await createComponent(2);
    const product = await createProduct({
      categoryId: category.id,
      bom: [{ componentId: component.id, quantityRequired: 2 }],
    });
    const user = await createUser();
    await addToCart(user.id, product.id, 2); // needs 4, only 2 available

    await expect(createOrderFromCart(user.id, validCheckoutInput)).rejects.toThrow(CheckoutError);

    const orderCount = await prisma.order.count();
    expect(orderCount).toBe(0);

    const unchangedComponent = await prisma.component.findUniqueOrThrow({ where: { id: component.id } });
    expect(unchangedComponent.stockQuantity).toBe(2);
  });

  it("does not partially deduct inventory when only one of several components is short", async () => {
    const category = await createCategory();
    const plentifulComponent = await createComponent(100);
    const scarceComponent = await createComponent(1);
    const product = await createProduct({
      categoryId: category.id,
      bom: [
        { componentId: plentifulComponent.id, quantityRequired: 1 },
        { componentId: scarceComponent.id, quantityRequired: 5 },
      ],
    });
    const user = await createUser();
    await addToCart(user.id, product.id, 1);

    await expect(createOrderFromCart(user.id, validCheckoutInput)).rejects.toThrow(CheckoutError);

    const plentiful = await prisma.component.findUniqueOrThrow({ where: { id: plentifulComponent.id } });
    const scarce = await prisma.component.findUniqueOrThrow({ where: { id: scarceComponent.id } });
    expect(plentiful.stockQuantity).toBe(100); // untouched, not partially deducted
    expect(scarce.stockQuantity).toBe(1);
    expect(await prisma.inventoryMovement.count()).toBe(0);
    expect(await prisma.order.count()).toBe(0);
  });

  it("combines shared component requirements across multiple kits in one cart", async () => {
    const category = await createCategory();
    const sharedComponent = await createComponent(20);
    const productA = await createProduct({
      categoryId: category.id,
      bom: [{ componentId: sharedComponent.id, quantityRequired: 1 }],
    });
    const productB = await createProduct({
      categoryId: category.id,
      bom: [{ componentId: sharedComponent.id, quantityRequired: 1 }],
    });
    const user = await createUser();
    await addToCart(user.id, productA.id, 2); // 2 units
    await addToCart(user.id, productB.id, 1); // 1 unit -> combined 3

    await createOrderFromCart(user.id, validCheckoutInput);

    const updated = await prisma.component.findUniqueOrThrow({ where: { id: sharedComponent.id } });
    expect(updated.stockQuantity).toBe(17); // 20 - 3

    const movements = await prisma.inventoryMovement.findMany({ where: { componentId: sharedComponent.id } });
    expect(movements).toHaveLength(1); // one combined movement, not two separate ones
    expect(movements[0].quantityChange).toBe(-3);
  });

  it("rejects checkout for a product that has been deactivated since being added to the cart", async () => {
    const category = await createCategory();
    const component = await createComponent(10);
    const product = await createProduct({
      categoryId: category.id,
      bom: [{ componentId: component.id, quantityRequired: 1 }],
    });
    const user = await createUser();
    await addToCart(user.id, product.id, 1);
    await prisma.product.update({ where: { id: product.id }, data: { isActive: false } });

    await expect(createOrderFromCart(user.id, validCheckoutInput)).rejects.toThrow(CheckoutError);
    expect(await prisma.order.count()).toBe(0);
  });

  it("rejects checkout on an empty cart", async () => {
    const user = await createUser();
    await expect(createOrderFromCart(user.id, validCheckoutInput)).rejects.toThrow(CheckoutError);
  });

  it("only allows one of two concurrent checkouts to succeed when stock covers just one", async () => {
    const category = await createCategory();
    const component = await createComponent(5); // enough for exactly one order of 5
    const product = await createProduct({
      categoryId: category.id,
      bom: [{ componentId: component.id, quantityRequired: 5 }],
    });
    const userA = await createUser();
    const userB = await createUser();
    await addToCart(userA.id, product.id, 1);
    await addToCart(userB.id, product.id, 1);

    const results = await Promise.allSettled([
      createOrderFromCart(userA.id, validCheckoutInput),
      createOrderFromCart(userB.id, validCheckoutInput),
    ]);

    const fulfilled = results.filter((r) => r.status === "fulfilled");
    const rejected = results.filter((r) => r.status === "rejected");
    expect(fulfilled).toHaveLength(1);
    expect(rejected).toHaveLength(1);

    const finalComponent = await prisma.component.findUniqueOrThrow({ where: { id: component.id } });
    expect(finalComponent.stockQuantity).toBe(0); // never goes negative
  });
});
