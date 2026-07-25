"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { updateOrderStatus } from "@/services/order.service";
import { updateOrderStatusSchema } from "@/lib/validations/order";
import { OrderTransitionError } from "@/services/errors";

export type OrderActionState = {
  error?: string;
  success?: boolean;
};

export async function updateOrderStatusAction(
  _prevState: OrderActionState,
  formData: FormData
): Promise<OrderActionState> {
  await requireAdmin();

  const parsed = updateOrderStatusSchema.safeParse({
    orderId: formData.get("orderId"),
    status: formData.get("status"),
  });
  if (!parsed.success) {
    return { error: "Invalid status transition." };
  }

  try {
    await updateOrderStatus(parsed.data.orderId, parsed.data.status);
  } catch (err) {
    if (err instanceof OrderTransitionError) return { error: err.message };
    throw err;
  }

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${parsed.data.orderId}`);
  revalidatePath("/admin");
  return { success: true };
}
