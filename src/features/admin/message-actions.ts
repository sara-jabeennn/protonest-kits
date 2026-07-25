"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { z } from "zod";

const statusEnum = z.enum(["NEW", "READ", "RESOLVED"]);

export async function updateMessageStatusAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = formData.get("id");
  const status = statusEnum.safeParse(formData.get("status"));
  if (typeof id !== "string" || !id || !status.success) return;

  await prisma.contactMessage.update({ where: { id }, data: { status: status.data } });
  revalidatePath("/admin/messages");
}
