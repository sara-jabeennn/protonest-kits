"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Minus, Plus, X } from "lucide-react";
import { formatPKR } from "@/lib/utils";
import { removeCartItemAction, updateCartItemAction } from "@/features/cart/actions";
import { ProductMedia } from "@/components/store/product-visual";

export type CartItemRowData = {
  id: string;
  productId: string;
  productName: string;
  productSlug: string;
  images: string[];
  categorySlug: string;
  price: number;
  quantity: number;
  buildableQuantity: number;
  lineTotal: number;
};

export function CartItemRow({ item }: { item: CartItemRowData }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function changeQuantity(nextQuantity: number) {
    if (nextQuantity < 1 || nextQuantity > item.buildableQuantity) return;
    const formData = new FormData();
    formData.set("cartItemId", item.id);
    formData.set("quantity", String(nextQuantity));
    startTransition(async () => {
      await updateCartItemAction(formData);
      router.refresh();
    });
  }

  function remove() {
    const formData = new FormData();
    formData.set("cartItemId", item.id);
    startTransition(async () => {
      await removeCartItemAction(formData);
      router.refresh();
    });
  }

  return (
    <div className="flex gap-4 border-b border-border py-5 last:border-0">
      <Link
        href={`/products/${item.productSlug}`}
        className="relative h-24 w-24 shrink-0 overflow-hidden rounded-[var(--radius-card)] border border-border"
      >
        <ProductMedia
          images={item.images}
          categorySlug={item.categorySlug}
          alt={item.productName}
          sizes="96px"
        />
      </Link>

      <div className="flex flex-1 flex-col justify-between">
        <div className="flex items-start justify-between gap-4">
          <div>
            <Link href={`/products/${item.productSlug}`} className="font-medium text-foreground hover:text-accent">
              {item.productName}
            </Link>
            <p className="mt-1 text-sm text-muted">{formatPKR(item.price)} each</p>
            {item.quantity > item.buildableQuantity && (
              <p className="mt-1 text-sm text-danger">
                Only {item.buildableQuantity} buildable now — reduce quantity to check out.
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={remove}
            aria-label="Remove item"
            className="text-muted hover:text-danger"
            disabled={isPending}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center rounded-[var(--radius-card)] border border-border">
            <button
              type="button"
              aria-label="Decrease quantity"
              className="flex h-9 w-9 items-center justify-center text-muted hover:text-foreground disabled:opacity-40"
              onClick={() => changeQuantity(item.quantity - 1)}
              disabled={isPending || item.quantity <= 1}
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="w-8 text-center text-sm font-medium text-foreground">{item.quantity}</span>
            <button
              type="button"
              aria-label="Increase quantity"
              className="flex h-9 w-9 items-center justify-center text-muted hover:text-foreground disabled:opacity-40"
              onClick={() => changeQuantity(item.quantity + 1)}
              disabled={isPending || item.quantity >= item.buildableQuantity}
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
          <span className="font-semibold text-foreground">{formatPKR(item.lineTotal)}</span>
        </div>
      </div>
    </div>
  );
}
