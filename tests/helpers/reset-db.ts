import { prisma } from "@/lib/db";

/** Truncates every application table between tests so each test starts from a clean slate. */
export async function resetDatabase(): Promise<void> {
  await prisma.$transaction([
    prisma.inventoryMovement.deleteMany(),
    prisma.orderItemComponent.deleteMany(),
    prisma.orderItem.deleteMany(),
    prisma.order.deleteMany(),
    prisma.cartItem.deleteMany(),
    prisma.cart.deleteMany(),
    prisma.productComponent.deleteMany(),
    prisma.product.deleteMany(),
    prisma.category.deleteMany(),
    prisma.component.deleteMany(),
    prisma.contactMessage.deleteMany(),
    prisma.session.deleteMany(),
    prisma.user.deleteMany(),
  ]);
}
