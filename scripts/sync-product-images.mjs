// One-time sync: updates every existing Product row's `images` field to point at the
// curated local photography (public/images/<slug>.png|jpg) instead of the old placeholder
// SVG paths, matched by product slug. Safe to re-run — it's idempotent.
//
// Usage:
//   node scripts/sync-product-images.mjs
//
// Requires DATABASE_URL to be set (reads .env / .env.local automatically via Next-style
// dotenv loading, same as prisma/seed.ts).
import { PrismaClient } from "@prisma/client";
import { config } from "dotenv";
import path from "node:path";

config({ path: path.resolve(process.cwd(), ".env") });
config({ path: path.resolve(process.cwd(), ".env.local"), override: true });

const CURATED_PRODUCT_IMAGES = {
  "arduino-led-basics-kit": "/images/arduino-led-basics-kit.png",
  "automatic-plant-watering-kit": "/images/automatic-plant-watering-kit.png",
  "bluetooth-controlled-car-kit": "/images/bluetooth-controlled-car-kit.png",
  "digital-temperature-monitor-kit": "/images/digital-temperature-monitor-kit.png",
  "environmental-monitoring-station": "/images/environmental-monitoring-station.png",
  "iot-weather-station-kit": "/images/iot-weather-station-kit.jpg",
  "line-following-robot-kit": "/images/line-following-robot-kit.png",
  "motion-activated-alarm-kit": "/images/motion-activated-alarm-kit.png",
  "raspberry-pi-security-camera-kit": "/images/raspberry-pi-security-camera-kit.png",
  "smart-night-lamp-kit": "/images/smart-night-lamp-kit.png",
  "smart-parking-system-kit": "/images/smart-parking-system-kit.png",
  "wifi-home-automation-kit": "/images/wifi-home-automation-kit.png",
};

const prisma = new PrismaClient();

function isStale(src) {
  return (
    !src ||
    src.startsWith("/images/products/") ||
    src.startsWith("/images/categories/") ||
    src === "/images/hero.svg"
  );
}

async function main() {
  const products = await prisma.product.findMany({
    select: { id: true, slug: true, sku: true, name: true, images: true },
  });

  let updated = 0;
  let skippedHasRealImage = 0;
  let skippedNoCuratedMatch = 0;

  for (const product of products) {
    const curated = CURATED_PRODUCT_IMAGES[product.slug];
    const hasOnlyStaleImages = product.images.every(isStale);

    if (!hasOnlyStaleImages) {
      skippedHasRealImage += 1;
      continue; // Respect any real photo an admin has already set.
    }

    if (!curated) {
      skippedNoCuratedMatch += 1;
      console.log(`No curated photo for "${product.name}" (slug: ${product.slug}, sku: ${product.sku}) — left as-is.`);
      continue;
    }

    await prisma.product.update({
      where: { id: product.id },
      data: { images: [curated] },
    });
    updated += 1;
    console.log(`Updated ${product.name} (${product.slug}) -> ${curated}`);
  }

  console.log(
    `\nDone. ${updated} updated, ${skippedHasRealImage} already had a real image, ${skippedNoCuratedMatch} had no curated match.`
  );
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
