"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { updateProfileAction, type ProfileActionState } from "@/features/account/actions";
import { Label, Input, FieldError } from "@/components/ui/form";
import { Button } from "@/components/ui/button";

const initialState: ProfileActionState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? "Saving..." : "Save changes"}
    </Button>
  );
}

export function ProfileForm({ name, phone }: { name: string; phone: string }) {
  const [state, formAction] = useActionState(updateProfileAction, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div>
        <Label htmlFor="name">Full name</Label>
        <Input id="name" name="name" defaultValue={name} required />
        <FieldError>{state.fieldErrors?.name}</FieldError>
      </div>
      <div>
        <Label htmlFor="phone">Phone</Label>
        <Input id="phone" name="phone" defaultValue={phone} />
        <FieldError>{state.fieldErrors?.phone}</FieldError>
      </div>
      <div className="flex items-center gap-3">
        <SubmitButton />
        {state.success && <span className="text-sm text-success">Saved.</span>}
      </div>
    </form>
  );
}
