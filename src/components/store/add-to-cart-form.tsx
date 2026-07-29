"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { addToCartAction, type CartActionState } from "@/features/cart/actions";
import { Button } from "@/components/ui/button";
import { Minus, Plus } from "lucide-react";

function SubmitButton({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" disabled={disabled || pending} className="flex-1">
      {pending ? "Adding..." : "Add to cart"}
    </Button>
  );
}

const initialState: CartActionState = {};

export function AddToCartForm({
  productId,
  buildableQuantity,
}: {
  productId: string;
  buildableQuantity: number;
}) {
  const [state, formAction] = useActionState(addToCartAction, initialState);
  const [quantity, setQuantity] = useState(1);
  const outOfStock = buildableQuantity <= 0;

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="quantity" value={quantity} />

      <div className="flex items-center gap-3">
        <div className="flex items-center rounded-[var(--radius-card)] border border-border bg-surface">
          <button
            type="button"
            aria-label="Decrease quantity"
            className="flex h-12 w-11 items-center justify-center text-muted transition-colors hover:text-foreground disabled:opacity-30"
            disabled={outOfStock || quantity <= 1}
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-8 text-center text-sm font-semibold text-foreground">{quantity}</span>
          <button
            type="button"
            aria-label="Increase quantity"
            className="flex h-12 w-11 items-center justify-center text-muted transition-colors hover:text-foreground disabled:opacity-30"
            disabled={outOfStock || quantity >= buildableQuantity}
            onClick={() => setQuantity((q) => Math.min(buildableQuantity, q + 1))}
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
        <SubmitButton disabled={outOfStock} />
      </div>

      {state.error && <p className="text-sm text-danger">{state.error}</p>}
      {state.success && <p className="text-sm text-success">Added to cart.</p>}
      {outOfStock && <p className="text-sm text-danger">This kit is currently out of stock.</p>}
    </form>
  );
}
