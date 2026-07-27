import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Container } from "@/components/ui/container";
import { Card, CardContent } from "@/components/ui/card";
import { CheckoutForm } from "@/components/store/checkout-form";
import { requireUser } from "@/lib/auth";
import { getCartWithDetails } from "@/services/cart.service";
import { calculateShippingFee, formatPKR } from "@/lib/utils";

export const metadata: Metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  const user = await requireUser();
  const cart = await getCartWithDetails(user.id);

  if (cart.items.length === 0) {
    redirect("/cart");
  }

  const hasBlockingIssue = cart.items.some((item) => item.quantity > item.buildableQuantity);
  if (hasBlockingIssue) {
    redirect("/cart");
  }

  const shippingFee = calculateShippingFee(cart.subtotal);
  const total = cart.subtotal + shippingFee;

  return (
    <Container className="py-10 sm:py-14">
      <div className="mb-8 border-b border-border pb-8">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Checkout</h1>
        <p className="mt-2 text-muted">Review your details and confirm your Cash on Delivery order.</p>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_360px]">
        <Card>
          <CardContent>
            <CheckoutForm
              defaultName={user.name}
              defaultEmail={user.email}
              defaultPhone={user.phone ?? ""}
            />
          </CardContent>
        </Card>

        <Card className="h-fit lg:sticky lg:top-24">
          <CardContent className="flex flex-col gap-4">
            <h2 className="text-lg font-semibold text-foreground">Order Summary</h2>
            <ul className="flex flex-col gap-3">
              {cart.items.map((item) => (
                <li key={item.id} className="flex justify-between text-sm">
                  <span className="text-muted">
                    {item.product.name} × {item.quantity}
                  </span>
                  <span className="font-medium text-foreground">{formatPKR(item.lineTotal)}</span>
                </li>
              ))}
            </ul>
            <div className="flex justify-between border-t border-border pt-4 text-sm">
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
          </CardContent>
        </Card>
      </div>
    </Container>
  );
}
