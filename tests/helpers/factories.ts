import { prisma } from "@/lib/db";
import bcrypt from "bcryptjs";

let counter = 0;
function unique(prefix: string): string {
  counter += 1;
  return `${prefix}-${Date.now()}-${counter}`;
}

export async function createUser(overrides: { role?: "CUSTOMER" | "ADMIN" } = {}) {
  const email = `${unique("user")}@example.com`;
  const user = await prisma.user.create({
    data: {
      name: "Test User",
      email,
      passwordHash: await bcrypt.hash("Password123!", 4),
      role: overrides.role ?? "CUSTOMER",
      phone: "+92 300 1234567",
    },
  });
  await prisma.cart.create({ data: { userId: user.id } });
  return user;
}

export async function createCategory() {
  const slug = unique("category");
  return prisma.category.create({
    data: { name: "Test Category", slug, description: "A test category" },
  });
}

export async function createComponent(stockQuantity = 10, reorderLevel = 5) {
  const sku = unique("COMP");
  return prisma.component.create({
    data: {
      name: `Test Component ${sku}`,
      sku,
      stockQuantity,
      reorderLevel,
      unit: "pcs",
    },
  });
}

export async function createProduct(params: {
  categoryId: string;
  price?: number;
  bom: { componentId: string; quantityRequired: number }[];
}) {
  const slug = unique("product");
  return prisma.product.create({
    data: {
      name: `Test Product ${slug}`,
      slug,
      sku: unique("SKU"),
      shortDescription: "Short description",
      description: "Full description",
      price: params.price ?? 1000,
      categoryId: params.categoryId,
      difficulty: "BEGINNER",
      estimatedBuildHours: 1,
      technologies: [],
      learningOutcomes: [],
      images: ["/images/products/placeholder-1.svg"],
      components: {
        create: params.bom.map((line) => ({
          componentId: line.componentId,
          quantityRequired: line.quantityRequired,
        })),
      },
    },
  });
}

export async function addToCart(userId: string, productId: string, quantity: number) {
  const cart = await prisma.cart.findUniqueOrThrow({ where: { userId } });
  return prisma.cartItem.create({ data: { cartId: cart.id, productId, quantity } });
}

export const validCheckoutInput = {
  customerName: "Test Customer",
  email: "customer@example.com",
  phone: "+92 300 1234567",
  addressLine: "123 Test Street",
  city: "Lahore",
  province: "Punjab",
  postalCode: "54000",
  notes: "",
  acceptTerms: true as const,
};
