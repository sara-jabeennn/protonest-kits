"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Banknote } from "lucide-react";
import { checkoutAction, type CheckoutActionState } from "@/features/checkout/actions";
import { Label, Input, Textarea, FieldError, FormError } from "@/components/ui/form";
import { Button } from "@/components/ui/button";

const initialState: CheckoutActionState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" disabled={pending} className="w-full">
      {pending ? "Placing order..." : "Place order (Cash on Delivery)"}
    </Button>
  );
}

function SectionHeading({ number, title }: { number: number; title: string }) {
  return (
    <div className="mb-5 flex items-center gap-3">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent-soft text-sm font-semibold text-accent">
        {number}
      </span>
      <h2 className="text-base font-semibold text-foreground">{title}</h2>
    </div>
  );
}

export function CheckoutForm({
  defaultName,
  defaultEmail,
  defaultPhone,
}: {
  defaultName: string;
  defaultEmail: string;
  defaultPhone: string;
}) {
  const [state, formAction] = useActionState(checkoutAction, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-10">
      <FormError>{state.error}</FormError>

      <section>
        <SectionHeading number={1} title="Contact information" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="customerName">Full name</Label>
            <Input id="customerName" name="customerName" defaultValue={defaultName} required />
            <FieldError>{state.fieldErrors?.customerName}</FieldError>
          </div>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" defaultValue={defaultEmail} required />
            <FieldError>{state.fieldErrors?.email}</FieldError>
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="phone">Phone</Label>
            <Input id="phone" name="phone" type="tel" defaultValue={defaultPhone} required />
            <FieldError>{state.fieldErrors?.phone}</FieldError>
          </div>
        </div>
      </section>

      <section className="border-t border-border pt-8">
        <SectionHeading number={2} title="Shipping address" />
        <div className="flex flex-col gap-4">
          <div>
            <Label htmlFor="addressLine">Address</Label>
            <Input id="addressLine" name="addressLine" placeholder="House / street / area" required />
            <FieldError>{state.fieldErrors?.addressLine}</FieldError>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <Label htmlFor="city">City</Label>
              <Input id="city" name="city" required />
              <FieldError>{state.fieldErrors?.city}</FieldError>
            </div>
            <div>
              <Label htmlFor="province">Province / region</Label>
              <Input id="province" name="province" required />
              <FieldError>{state.fieldErrors?.province}</FieldError>
            </div>
            <div>
              <Label htmlFor="postalCode">Postal code (optional)</Label>
              <Input id="postalCode" name="postalCode" />
            </div>
          </div>
          <div>
            <Label htmlFor="notes">Order notes (optional)</Label>
            <Textarea id="notes" name="notes" placeholder="Delivery instructions, landmark, etc." />
          </div>
        </div>
      </section>

      <section className="border-t border-border pt-8">
        <SectionHeading number={3} title="Payment & review" />
        <div className="flex items-start gap-3 rounded-[var(--radius-card)] border border-accent/25 bg-accent-soft p-4 text-sm">
          <Banknote className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
          <div>
            <p className="font-medium text-foreground">Cash on Delivery</p>
            <p className="mt-1 text-muted">Pay in cash when your kit arrives.</p>
          </div>
        </div>

        <label className="mt-5 flex items-start gap-2 text-sm text-foreground">
          <input type="checkbox" name="acceptTerms" required className="mt-0.5 h-4 w-4 rounded border-border accent-accent" />
          <span>
            I agree to the{" "}
            <a href="/terms" target="_blank" className="text-accent hover:underline">
              Terms &amp; Conditions
            </a>{" "}
            and{" "}
            <a href="/shipping-returns" target="_blank" className="text-accent hover:underline">
              Shipping &amp; Returns Policy
            </a>
            .
          </span>
        </label>
        <FieldError>{state.fieldErrors?.acceptTerms}</FieldError>

        <div className="mt-6">
          <SubmitButton />
        </div>
      </section>
    </form>
  );
}
