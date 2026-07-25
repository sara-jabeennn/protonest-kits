"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { addToCartSchema, removeCartItemSchema, updateCartItemSchema } from "@/lib/validations/cart";
import * as cartService from "@/services/cart.service";
import { CheckoutError } from "@/services/errors";

export type CartActionState = {
  error?: string;
  success?: boolean;
};

export async function addToCartAction(
  _prevState: CartActionState,
  formData: FormData
): Promise<CartActionState> {
  const user = await requireUser();

  const parsed = addToCartSchema.safeParse({
    productId: formData.get("productId"),
    quantity: formData.get("quantity"),
  });
  if (!parsed.success) {
    return { error: "Invalid quantity." };
  }

  try {
    await cartService.addToCart(user.id, parsed.data.productId, parsed.data.quantity);
  } catch (err) {
    if (err instanceof CheckoutError) return { error: err.message };
    throw err;
  }

  revalidatePath("/cart");
  revalidatePath("/", "layout");
  return { success: true };
}

export async function updateCartItemAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const parsed = updateCartItemSchema.safeParse({
    cartItemId: formData.get("cartItemId"),
    quantity: formData.get("quantity"),
  });
  if (!parsed.success) return;

  try {
    await cartService.updateCartItemQuantity(user.id, parsed.data.cartItemId, parsed.data.quantity);
  } catch (err) {
    if (!(err instanceof CheckoutError)) throw err;
    // Buildable-quantity/active-product violation: leave the cart item unchanged. The cart
    // page itself displays each item's buildable quantity so the user can see why.
  }

  revalidatePath("/cart");
  revalidatePath("/", "layout");
}

export async function removeCartItemAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const parsed = removeCartItemSchema.safeParse({ cartItemId: formData.get("cartItemId") });
  if (!parsed.success) return;

  await cartService.removeCartItem(user.id, parsed.data.cartItemId);
  revalidatePath("/cart");
  revalidatePath("/", "layout");
}
