import type { Metadata } from "next";
import { ShoppingCart } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Card, CardContent } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { CartItemRow } from "@/components/store/cart-item-row";
import { requireUser } from "@/lib/auth";
import { getCartWithDetails } from "@/services/cart.service";
import { calculateShippingFee, formatPKR } from "@/lib/utils";

export const metadata: Metadata = { title: "Your Cart" };

export default async function CartPage() {
  const user = await requireUser();
  const cart = await getCartWithDetails(user.id);

  if (cart.items.length === 0) {
    return (
      <Container className="py-16">
        <EmptyState
          icon={<ShoppingCart className="h-10 w-10" />}
          title="Your cart is empty"
          description="Browse our project kits and add one to get started."
          action={<ButtonLink href="/products">Continue shopping</ButtonLink>}
        />
      </Container>
    );
  }

  const hasBlockingIssue = cart.items.some((item) => item.quantity > item.buildableQuantity);
  const shippingFee = calculateShippingFee(cart.subtotal);
  const total = cart.subtotal + shippingFee;

  return (
    <Container className="py-10 sm:py-14">
      <div className="mb-8 border-b border-border pb-8">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Your Cart</h1>
        <p className="mt-2 text-muted">
          {cart.items.length} item{cart.items.length === 1 ? "" : "s"} ready for checkout
        </p>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_360px]">
        <Card>
          <CardContent className="divide-y divide-border p-0 px-5">
            {cart.items.map((item) => (
              <CartItemRow
                key={item.id}
                item={{
                  id: item.id,
                  productId: item.productId,
                  productName: item.product.name,
                  productSlug: item.product.slug,
                  images: item.product.images,
                  categorySlug: item.product.category.slug,
                  price: item.product.price.toNumber(),
                  quantity: item.quantity,
                  buildableQuantity: item.buildableQuantity,
                  lineTotal: item.lineTotal,
                }}
              />
            ))}
          </CardContent>
        </Card>

        <Card className="h-fit lg:sticky lg:top-24">
          <CardContent className="flex flex-col gap-4">
            <h2 className="text-lg font-semibold text-foreground">Order Summary</h2>
            <div className="flex justify-between text-sm">
              <span className="text-muted">Subtotal</span>
              <span className="font-medium text-foreground">{formatPKR(cart.subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted">Shipping</span>
              <span className="font-medium text-foreground">
                {shippingFee === 0 ? "Free" : formatPKR(shippingFee)}
              </span>
            </div>
            <div className="flex justify-between border-t border-border pt-4 text-base">
              <span className="font-semibold text-foreground">Total</span>
              <span className="font-bold text-foreground">{formatPKR(total)}</span>
            </div>

            {hasBlockingIssue && (
              <p className="text-sm text-danger">
                Some items exceed available stock. Adjust quantities before checking out.
              </p>
            )}

            <ButtonLink
              href="/checkout"
              size="lg"
              className={hasBlockingIssue ? "pointer-events-none opacity-50" : ""}
              aria-disabled={hasBlockingIssue}
            >
              Proceed to checkout
            </ButtonLink>
            <ButtonLink href="/products" variant="outline">
              Continue shopping
            </ButtonLink>
          </CardContent>
        </Card>
      </div>
    </Container>
  );
}
