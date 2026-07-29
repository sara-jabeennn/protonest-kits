/**
 * Single source of truth mapping curated product photography to product slugs.
 * Used by the seed script, the one-time DB sync script, and the storefront rendering
 * layer, so a product's image never falls back to the old placeholder system.
 */
export const CURATED_PRODUCT_IMAGES: Record<string, string> = {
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

/** Paths produced by the old placeholder-image generator — never real photography. */
function isStalePlaceholderPath(src: string): boolean {
  return (
    src.startsWith("/images/products/") ||
    src.startsWith("/images/categories/") ||
    src === "/images/hero.svg"
  );
}

/**
 * Resolves the image(s) that should actually be rendered for a product: real, non-stale
 * images already on the record win; otherwise fall back to the curated photo for that slug
 * (if one exists); otherwise an empty array so the caller renders a neutral empty state.
 */
export function resolveProductImages(slug: string, images: string[]): string[] {
  const valid = images.filter((src) => Boolean(src) && !isStalePlaceholderPath(src));
  if (valid.length > 0) return valid;

  const curated = CURATED_PRODUCT_IMAGES[slug];
  return curated ? [curated] : [];
}
