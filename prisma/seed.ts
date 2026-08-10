import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { categories, components, products } from "./seed-data";
import { createOrderFromCart, updateOrderStatus } from "../src/services/order.service";
import { CURATED_PRODUCT_IMAGES } from "../src/lib/product-images";

const prisma = new PrismaClient();

async function hash(password: string) {
  return bcrypt.hash(password, 12);
}

async function main() {
  console.log("Seeding categories...");
  const categoryBySlug = new Map<string, string>();
  for (const category of categories) {
    const record = await prisma.category.upsert({
      where: { slug: category.slug },
      update: { ...category },
      create: { ...category },
    });
    categoryBySlug.set(category.slug, record.id);
  }

  console.log("Seeding components...");
  const componentBySku = new Map<string, string>();
  for (const component of components) {
    const record = await prisma.component.upsert({
      where: { sku: component.sku },
      update: {
        name: component.name,
        description: component.description,
        stockQuantity: component.stockQuantity,
        reorderLevel: component.reorderLevel,
        unit: component.unit,
        costPrice: component.costPrice,
      },
      create: { ...component },
    });
    componentBySku.set(component.sku, record.id);
  }

  console.log("Seeding products and BOMs...");
  const productBySlug = new Map<string, string>();
  for (const product of products) {
    const categoryId = categoryBySlug.get(product.categorySlug);
    if (!categoryId) throw new Error(`Unknown category slug: ${product.categorySlug}`);

    const record = await prisma.product.upsert({
      where: { slug: product.slug },
      update: {
        name: product.name,
        sku: product.sku,
        shortDescription: product.shortDescription,
        description: product.description,
        price: product.price,
        compareAtPrice: product.compareAtPrice ?? null,
        categoryId,
        difficulty: product.difficulty,
        estimatedBuildHours: product.estimatedBuildHours,
        technologies: product.technologies,
        learningOutcomes: product.learningOutcomes,
        specifications: product.specifications,
        images: CURATED_PRODUCT_IMAGES[product.slug] ? [CURATED_PRODUCT_IMAGES[product.slug]] : [],
        isFeatured: product.isFeatured,
        isActive: true,
      },
      create: {
        name: product.name,
        slug: product.slug,
        sku: product.sku,
        shortDescription: product.shortDescription,
        description: product.description,
        price: product.price,
        compareAtPrice: product.compareAtPrice ?? null,
        categoryId,
        difficulty: product.difficulty,
        estimatedBuildHours: product.estimatedBuildHours,
        technologies: product.technologies,
        learningOutcomes: product.learningOutcomes,
        specifications: product.specifications,
        images: CURATED_PRODUCT_IMAGES[product.slug] ? [CURATED_PRODUCT_IMAGES[product.slug]] : [],
        isFeatured: product.isFeatured,
        isActive: true,
      },
    });
    productBySlug.set(product.slug, record.id);

    for (const line of product.bom) {
      const componentId = componentBySku.get(line.componentSku);
      if (!componentId) throw new Error(`Unknown component sku: ${line.componentSku}`);

      await prisma.productComponent.upsert({
        where: { productId_componentId: { productId: record.id, componentId } },
        update: { quantityRequired: line.quantityRequired },
        create: { productId: record.id, componentId, quantityRequired: line.quantityRequired },
      });
    }
  }

  console.log("Seeding admin account...");
  const isProduction = process.env.NODE_ENV === "production";

  let adminEmail: string;
  let adminPassword: string;
  let adminName: string;

  if (isProduction) {
    const { ADMIN_SEED_EMAIL, ADMIN_SEED_PASSWORD, ADMIN_SEED_NAME } = process.env;
    const missing = [
      !ADMIN_SEED_EMAIL && "ADMIN_SEED_EMAIL",
      !ADMIN_SEED_PASSWORD && "ADMIN_SEED_PASSWORD",
      !ADMIN_SEED_NAME && "ADMIN_SEED_NAME",
    ].filter(Boolean);
    if (missing.length > 0) {
      throw new Error(
        `Refusing to seed in production: missing required environment variable(s): ${missing.join(", ")}.`,
      );
    }
    adminEmail = ADMIN_SEED_EMAIL!;
    adminPassword = ADMIN_SEED_PASSWORD!;
    adminName = ADMIN_SEED_NAME!;
  } else {
    adminEmail = process.env.ADMIN_SEED_EMAIL ?? "admin@protonestkits.com";
    adminPassword = process.env.ADMIN_SEED_PASSWORD ?? "Admin123!Change";
    adminName = process.env.ADMIN_SEED_NAME ?? "ProtoNest Admin";
  }

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { role: "ADMIN", name: adminName },
    create: {
      email: adminEmail,
      name: adminName,
      passwordHash: await hash(adminPassword),
      role: "ADMIN",
      phone: "+92 300 0000000",
    },
  });
  console.log(`Admin account seeded: ${adminEmail}`);

  const seedDemoData = process.env.SEED_DEMO_DATA === "true";
  if (!seedDemoData) {
    console.log("SEED_DEMO_DATA is not 'true' — skipping demo customers, historical orders, and demo contact message.");
    console.log("Seed complete.");
    return;
  }

  console.log("Seeding demo customers...");
  const demoCustomers = [
    { name: "Ayesha Khan", email: "ayesha.khan@example.com", phone: "+92 301 1234567" },
    { name: "Bilal Ahmed", email: "bilal.ahmed@example.com", phone: "+92 302 2345678" },
    { name: "Sara Malik", email: "sara.malik@example.com", phone: "+92 303 3456789" },
  ];
  const demoPassword = "Customer123!";
  const customerIds: string[] = [];
  for (const customer of demoCustomers) {
    const record = await prisma.user.upsert({
      where: { email: customer.email },
      update: {},
      create: {
        ...customer,
        passwordHash: await hash(demoPassword),
        role: "CUSTOMER",
      },
    });
    await prisma.cart.upsert({
      where: { userId: record.id },
      update: {},
      create: { userId: record.id },
    });
    customerIds.push(record.id);
  }

  const existingOrderCount = await prisma.order.count();
  if (existingOrderCount === 0) {
    console.log("Simulating historical orders for realistic dashboard/demo data...");

    const slug = (s: string) => productBySlug.get(s)!;

    type SimulatedOrder = {
      customerId: string;
      items: { productSlug: string; quantity: number }[];
      progressTo: "PENDING" | "CONFIRMED" | "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED";
      daysAgo: number;
      address: { city: string; province: string; addressLine: string };
    };

    const simulated: SimulatedOrder[] = [
      {
        customerId: customerIds[0],
        items: [{ productSlug: "arduino-led-basics-kit", quantity: 2 }],
        progressTo: "DELIVERED",
        daysAgo: 25,
        address: { city: "Lahore", province: "Punjab", addressLine: "House 12, Street 4, DHA Phase 3" },
      },
      {
        customerId: customerIds[1],
        items: [
          { productSlug: "smart-parking-system-kit", quantity: 1 },
          { productSlug: "digital-temperature-monitor-kit", quantity: 1 },
        ],
        progressTo: "DELIVERED",
        daysAgo: 20,
        address: { city: "Karachi", province: "Sindh", addressLine: "Flat 4B, Block 6, Gulshan-e-Iqbal" },
      },
      {
        customerId: customerIds[2],
        items: [{ productSlug: "bluetooth-controlled-car-kit", quantity: 1 }],
        progressTo: "SHIPPED",
        daysAgo: 12,
        address: { city: "Islamabad", province: "Islamabad Capital Territory", addressLine: "Street 9, F-10/2" },
      },
      {
        customerId: customerIds[0],
        items: [
          { productSlug: "line-following-robot-kit", quantity: 1 },
          { productSlug: "arduino-led-basics-kit", quantity: 1 },
        ],
        progressTo: "PROCESSING",
        daysAgo: 7,
        address: { city: "Lahore", province: "Punjab", addressLine: "House 12, Street 4, DHA Phase 3" },
      },
      {
        customerId: customerIds[1],
        items: [{ productSlug: "raspberry-pi-security-camera-kit", quantity: 1 }],
        progressTo: "CONFIRMED",
        daysAgo: 3,
        address: { city: "Karachi", province: "Sindh", addressLine: "Flat 4B, Block 6, Gulshan-e-Iqbal" },
      },
      {
        customerId: customerIds[2],
        items: [{ productSlug: "smart-night-lamp-kit", quantity: 3 }],
        progressTo: "PENDING",
        daysAgo: 1,
        address: { city: "Islamabad", province: "Islamabad Capital Territory", addressLine: "Street 9, F-10/2" },
      },
      {
        customerId: customerIds[1],
        items: [{ productSlug: "iot-weather-station-kit", quantity: 1 }],
        progressTo: "CANCELLED",
        daysAgo: 15,
        address: { city: "Karachi", province: "Sindh", addressLine: "Flat 4B, Block 6, Gulshan-e-Iqbal" },
      },
    ];

    const STATUS_ORDER = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED"] as const;

    for (const sim of simulated) {
      const user = await prisma.user.findUniqueOrThrow({ where: { id: sim.customerId } });

      for (const item of sim.items) {
        await prisma.cartItem.create({
          data: { cartId: (await prisma.cart.findUniqueOrThrow({ where: { userId: user.id } })).id, productId: slug(item.productSlug), quantity: item.quantity },
        });
      }

      const order = await createOrderFromCart(user.id, {
        customerName: user.name,
        email: user.email,
        phone: user.phone ?? "+92 300 0000000",
        addressLine: sim.address.addressLine,
        city: sim.address.city,
        province: sim.address.province,
        postalCode: "54000",
        notes: "",
        acceptTerms: true,
      });

      const createdAt = new Date(Date.now() - sim.daysAgo * 24 * 60 * 60 * 1000);
      await prisma.order.update({ where: { id: order.id }, data: { createdAt, updatedAt: createdAt } });

      if (sim.progressTo === "CANCELLED") {
        await updateOrderStatus(order.id, "CANCELLED");
      } else {
        for (const status of STATUS_ORDER) {
          if (status === "PENDING") continue;
          await updateOrderStatus(order.id, status);
          if (status === sim.progressTo) break;
        }
      }
    }
  } else {
    console.log("Orders already exist, skipping historical order simulation.");
  }

  console.log("Seeding a sample contact message...");
  await prisma.contactMessage.upsert({
    where: { id: "seed-contact-message" },
    update: {},
    create: {
      id: "seed-contact-message",
      name: "Hassan Raza",
      email: "hassan.raza@example.com",
      subject: "Bulk order for school workshop",
      message:
        "Hi, I'm organising a STEM workshop for 30 students and would like to know if bulk pricing is available for the Arduino LED Basics Kit. Thanks!",
      status: "NEW",
    },
  });

  console.log("Seed complete.");
  console.log(`Demo customer login: ${demoCustomers[0].email} / ${demoPassword}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
