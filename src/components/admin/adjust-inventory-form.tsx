"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useFormStatus } from "react-dom";
import { Label, Input, FormError } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { adjustInventoryAction, type ComponentActionState } from "@/features/admin/component-actions";

const initialState: ComponentActionState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? "Applying..." : "Apply adjustment"}
    </Button>
  );
}

export function AdjustInventoryForm({ componentId }: { componentId: string }) {
  const [state, formAction] = useActionState(adjustInventoryAction, initialState);
  const router = useRouter();

  useEffect(() => {
    if (state.success) router.refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.success]);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="componentId" value={componentId} />
      <FormError>{state.error}</FormError>
      {state.success && <p className="text-sm text-success">Inventory updated.</p>}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="quantityChange">Quantity change</Label>
          <Input
            id="quantityChange"
            name="quantityChange"
            type="number"
            required
            placeholder="e.g. 20 or -5"
          />
          <p className="mt-1 text-xs text-muted">Positive to restock, negative to remove stock.</p>
        </div>
        <div>
          <Label htmlFor="note">Note (optional)</Label>
          <Input id="note" name="note" placeholder="e.g. New shipment received" />
        </div>
      </div>

      <div>
        <SubmitButton />
      </div>
    </form>
  );
}
