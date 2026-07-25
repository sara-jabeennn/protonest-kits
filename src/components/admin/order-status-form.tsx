"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useFormStatus } from "react-dom";
import { Select, FormError } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { ALLOWED_ORDER_TRANSITIONS } from "@/lib/validations/order";
import { updateOrderStatusAction, type OrderActionState } from "@/features/admin/order-actions";
import { ORDER_STATUS_LABELS } from "@/lib/utils";
import type { OrderStatus } from "@prisma/client";

const initialState: OrderActionState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="sm" disabled={pending}>
      {pending ? "Updating..." : "Update status"}
    </Button>
  );
}

export function OrderStatusForm({ orderId, status }: { orderId: string; status: OrderStatus }) {
  const [state, formAction] = useActionState(updateOrderStatusAction, initialState);
  const options = ALLOWED_ORDER_TRANSITIONS[status] ?? [];
  const [nextStatus, setNextStatus] = useState<OrderStatus | "">(options[0] ?? "");
  const router = useRouter();

  useEffect(() => {
    if (state.success) router.refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.success]);

  if (options.length === 0) {
    return <p className="text-sm text-muted">No further status changes are available for this order.</p>;
  }

  return (
    <form action={formAction} className="flex flex-wrap items-end gap-3">
      <input type="hidden" name="orderId" value={orderId} />
      <div>
        <Select
          name="status"
          value={nextStatus}
          onChange={(e) => setNextStatus(e.target.value as OrderStatus)}
          aria-label="New status"
        >
          {options.map((opt) => (
            <option key={opt} value={opt}>
              {ORDER_STATUS_LABELS[opt]}
            </option>
          ))}
        </Select>
      </div>
      <SubmitButton />
      <FormError>{state.error}</FormError>
    </form>
  );
}
