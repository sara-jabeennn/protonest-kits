"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { submitContactAction, type ContactActionState } from "@/features/contact/actions";
import { Label, Input, Textarea, FieldError, FormError } from "@/components/ui/form";
import { Button } from "@/components/ui/button";

const initialState: ContactActionState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" disabled={pending}>
      {pending ? "Sending..." : "Send message"}
    </Button>
  );
}

export function ContactForm() {
  const [state, formAction] = useActionState(submitContactAction, initialState);

  if (state.success) {
    return (
      <div className="rounded-[var(--radius-card)] border border-success/30 bg-success-bg p-6 text-success">
        <p className="font-semibold">Thanks for reaching out!</p>
        <p className="mt-1 text-sm">We&apos;ve received your message and will get back to you soon.</p>
      </div>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <FormError>{state.error}</FormError>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="name">Name</Label>
          <Input id="name" name="name" required />
          <FieldError>{state.fieldErrors?.name}</FieldError>
        </div>
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" required />
          <FieldError>{state.fieldErrors?.email}</FieldError>
        </div>
      </div>
      <div>
        <Label htmlFor="subject">Subject</Label>
        <Input id="subject" name="subject" required />
        <FieldError>{state.fieldErrors?.subject}</FieldError>
      </div>
      <div>
        <Label htmlFor="message">Message</Label>
        <Textarea id="message" name="message" className="min-h-32" required />
        <FieldError>{state.fieldErrors?.message}</FieldError>
      </div>
      <SubmitButton />
    </form>
  );
}
