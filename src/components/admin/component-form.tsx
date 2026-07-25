"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useFormStatus } from "react-dom";
import { Label, Input, Textarea, FieldError, FormError } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import type { ComponentActionState } from "@/features/admin/component-actions";

const initialState: ComponentActionState = {};

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? "Saving..." : label}
    </Button>
  );
}

export function ComponentForm({
  action,
  component,
  onSaved,
  submitLabel = "Save component",
  showInitialStock = false,
}: {
  action: (state: ComponentActionState, formData: FormData) => Promise<ComponentActionState>;
  component?: {
    id: string;
    name: string;
    sku: string;
    description: string | null;
    stockQuantity: number;
    reorderLevel: number;
    unit: string;
    costPrice: unknown;
    imageUrl: string | null;
    isActive: boolean;
  };
  onSaved?: () => void;
  submitLabel?: string;
  showInitialStock?: boolean;
}) {
  const [state, formAction] = useActionState(action, initialState);
  const router = useRouter();

  useEffect(() => {
    if (state.success) {
      router.refresh();
      onSaved?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.success]);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      {component && <input type="hidden" name="id" value={component.id} />}
      <FormError>{state.error}</FormError>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="name">Name</Label>
          <Input id="name" name="name" defaultValue={component?.name} required />
          <FieldError>{state.fieldErrors?.name}</FieldError>
        </div>
        <div>
          <Label htmlFor="sku">SKU</Label>
          <Input id="sku" name="sku" defaultValue={component?.sku} required />
          <FieldError>{state.fieldErrors?.sku}</FieldError>
        </div>
      </div>

      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" name="description" defaultValue={component?.description ?? ""} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {showInitialStock && (
          <div>
            <Label htmlFor="stockQuantity">Initial stock</Label>
            <Input id="stockQuantity" name="stockQuantity" type="number" min={0} defaultValue={0} required />
            <FieldError>{state.fieldErrors?.stockQuantity}</FieldError>
          </div>
        )}
        <div>
          <Label htmlFor="reorderLevel">Reorder level</Label>
          <Input
            id="reorderLevel"
            name="reorderLevel"
            type="number"
            min={0}
            defaultValue={component?.reorderLevel ?? 5}
            required
          />
          <FieldError>{state.fieldErrors?.reorderLevel}</FieldError>
        </div>
        <div>
          <Label htmlFor="unit">Unit</Label>
          <Input id="unit" name="unit" defaultValue={component?.unit ?? "pcs"} required />
        </div>
        <div>
          <Label htmlFor="costPrice">Cost price (PKR, optional)</Label>
          <Input
            id="costPrice"
            name="costPrice"
            type="number"
            min={0}
            step="0.01"
            defaultValue={component?.costPrice ? String(component.costPrice) : ""}
          />
        </div>
      </div>

      <div>
        <Label htmlFor="imageUrl">Image URL (optional)</Label>
        <Input id="imageUrl" name="imageUrl" defaultValue={component?.imageUrl ?? ""} />
      </div>

      <label className="flex items-center gap-2 text-sm text-foreground">
        <input
          type="checkbox"
          name="isActive"
          defaultChecked={component?.isActive ?? true}
          className="h-4 w-4 rounded border-border accent-accent"
        />
        Active
      </label>

      <div>
        <SubmitButton label={submitLabel} />
      </div>
    </form>
  );
}
