"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { checkoutSchema } from "@/lib/validations/checkout";
import { createOrderFromCart } from "@/services/order.service";
import { CheckoutError } from "@/services/errors";

export type CheckoutActionState = {
  error?: string;
  fieldErrors?: Record<string, string>;
};

export async function checkoutAction(
  _prevState: CheckoutActionState,
  formData: FormData
): Promise<CheckoutActionState> {
  const user = await requireUser();

  const parsed = checkoutSchema.safeParse({
    customerName: formData.get("customerName"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    addressLine: formData.get("addressLine"),
    city: formData.get("city"),
    province: formData.get("province"),
    postalCode: formData.get("postalCode"),
    notes: formData.get("notes"),
    acceptTerms: formData.get("acceptTerms") === "on",
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0]?.toString();
      if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { error: "Please fix the errors below.", fieldErrors };
  }

  let orderNumber: string;
  try {
    const order = await createOrderFromCart(user.id, parsed.data);
    orderNumber = order.orderNumber;
  } catch (err) {
    if (err instanceof CheckoutError) {
      return { error: err.message };
    }
    throw err;
  }

  redirect(`/order-success/${orderNumber}`);
}
