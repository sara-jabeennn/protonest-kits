import "server-only";
import { prisma } from "@/lib/db";
import { getProductsBuildableQuantities } from "@/services/inventory.service";
import { CheckoutError } from "@/services/errors";

export async function getOrCreateCart(userId: string) {
  const existing = await prisma.cart.findUnique({ where: { userId } });
  if (existing) return existing;
  return prisma.cart.create({ data: { userId } });
}

export async function getCartWithDetails(userId: string) {
  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: {
      items: {
        include: { product: { include: { category: true } } },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!cart) return { id: null, items: [], subtotal: 0 };

  const buildableByProduct = await getProductsBuildableQuantities(
    cart.items.map((i) => i.productId)
  );

  const items = cart.items.map((item) => ({
    id: item.id,
    productId: item.productId,
    quantity: item.quantity,
    product: item.product,
    buildableQuantity: buildableByProduct.get(item.productId)?.buildableQuantity ?? 0,
    lineTotal: item.product.price.toNumber() * item.quantity,
  }));

  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);

  return { id: cart.id, items, subtotal };
}

async function assertActiveAndBuildable(productId: string, requestedQuantity: number) {
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product || !product.isActive) {
    throw new CheckoutError("This product is not currently available.");
  }

  const buildable = await getProductsBuildableQuantities([productId]);
  const buildableQuantity = buildable.get(productId)?.buildableQuantity ?? 0;
  if (requestedQuantity > buildableQuantity) {
    throw new CheckoutError(
      buildableQuantity === 0
        ? "This kit is currently out of stock."
        : `Only ${buildableQuantity} unit(s) of this kit can currently be built.`
    );
  }

  return product;
}

export async function addToCart(userId: string, productId: string, quantity: number) {
  const cart = await getOrCreateCart(userId);
  const existingItem = await prisma.cartItem.findUnique({
    where: { cartId_productId: { cartId: cart.id, productId } },
  });

  const newQuantity = (existingItem?.quantity ?? 0) + quantity;
  await assertActiveAndBuildable(productId, newQuantity);

  if (existingItem) {
    await prisma.cartItem.update({
      where: { id: existingItem.id },
      data: { quantity: newQuantity },
    });
  } else {
    await prisma.cartItem.create({
      data: { cartId: cart.id, productId, quantity: newQuantity },
    });
  }
}

export async function updateCartItemQuantity(
  userId: string,
  cartItemId: string,
  quantity: number
) {
  const cartItem = await prisma.cartItem.findUnique({
    where: { id: cartItemId },
    include: { cart: true },
  });

  if (!cartItem || cartItem.cart.userId !== userId) {
    throw new CheckoutError("Cart item not found.");
  }

  await assertActiveAndBuildable(cartItem.productId, quantity);

  await prisma.cartItem.update({ where: { id: cartItemId }, data: { quantity } });
}

export async function removeCartItem(userId: string, cartItemId: string) {
  const cartItem = await prisma.cartItem.findUnique({
    where: { id: cartItemId },
    include: { cart: true },
  });

  if (!cartItem || cartItem.cart.userId !== userId) {
    throw new CheckoutError("Cart item not found.");
  }

  await prisma.cartItem.delete({ where: { id: cartItemId } });
}

export async function getCartItemCount(userId: string): Promise<number> {
  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: { items: { select: { quantity: true } } },
  });
  if (!cart) return 0;
  return cart.items.reduce((sum, item) => sum + item.quantity, 0);
}
