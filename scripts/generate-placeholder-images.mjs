// Generates a consistent set of placeholder SVG "product photography" assets so the storefront
// has a coherent visual system before real Cloudinary renders are dropped in. Same background
// family, same aspect ratio (4:3), same accent colour, per brief section 15.
import { writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { categories, products } from "../prisma/seed-data.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(__dirname, "..", "public");

const BG = "#f4f3ef";
const GRID = "#e2e1da";
const ACCENT = "#1e4fd8";
const ACCENT_SOFT = "#d7e2fb";
const INK = "#1c2027";
const MUTED = "#6b7280";

const CATEGORY_ICONS = {
  arduino: `<rect x="-34" y="-24" width="68" height="48" rx="6" fill="none" stroke="${ACCENT}" stroke-width="3"/>
    <rect x="-18" y="-10" width="36" height="20" rx="3" fill="${ACCENT}"/>
    ${[-26, -14, 14, 26].map((x) => `<line x1="${x}" y1="-24" x2="${x}" y2="-32" stroke="${ACCENT}" stroke-width="3"/><line x1="${x}" y1="24" x2="${x}" y2="32" stroke="${ACCENT}" stroke-width="3"/>`).join("")}`,
  robotics: `<circle cx="0" cy="-4" r="26" fill="none" stroke="${ACCENT}" stroke-width="3"/>
    <circle cx="-10" cy="-8" r="4" fill="${ACCENT}"/><circle cx="10" cy="-8" r="4" fill="${ACCENT}"/>
    <path d="M -12 8 Q 0 18 12 8" fill="none" stroke="${ACCENT}" stroke-width="3" stroke-linecap="round"/>
    <line x1="0" y1="-30" x2="0" y2="-40" stroke="${ACCENT}" stroke-width="3"/><circle cx="0" cy="-44" r="4" fill="${ACCENT}"/>
    <rect x="-30" y="22" width="60" height="10" rx="5" fill="${ACCENT}"/>`,
  iot: `<path d="M -34 -6 A 48 48 0 0 1 34 -6" fill="none" stroke="${ACCENT}" stroke-width="4" stroke-linecap="round"/>
    <path d="M -22 8 A 30 30 0 0 1 22 8" fill="none" stroke="${ACCENT}" stroke-width="4" stroke-linecap="round"/>
    <path d="M -10 20 A 13 13 0 0 1 10 20" fill="none" stroke="${ACCENT}" stroke-width="4" stroke-linecap="round"/>
    <circle cx="0" cy="30" r="5" fill="${ACCENT}"/>`,
  "raspberry-pi": `<rect x="-32" y="-22" width="64" height="44" rx="6" fill="none" stroke="${ACCENT}" stroke-width="3"/>
    <circle cx="-16" cy="-4" r="6" fill="${ACCENT_SOFT}" stroke="${ACCENT}" stroke-width="2"/>
    <circle cx="6" cy="-4" r="10" fill="${ACCENT_SOFT}" stroke="${ACCENT}" stroke-width="2"/>
    ${[-24, -8, 8, 24].map((x) => `<line x1="${x}" y1="22" x2="${x}" y2="32" stroke="${ACCENT}" stroke-width="3"/>`).join("")}`,
  "sensors-automation": `<path d="M -36 0 L -20 0 L -12 -22 L 0 22 L 10 -10 L 18 0 L 36 0" fill="none" stroke="${ACCENT}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`,
};

function shell({ title, tag, icon, footer }) {
  return `<svg width="800" height="600" viewBox="0 0 800 600" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <pattern id="grid" width="22" height="22" patternUnits="userSpaceOnUse">
      <circle cx="1" cy="1" r="1" fill="${GRID}" />
    </pattern>
  </defs>
  <rect width="800" height="600" fill="${BG}" />
  <rect width="800" height="600" fill="url(#grid)" />
  <rect x="24" y="24" width="752" height="552" rx="20" fill="#ffffff" stroke="${GRID}" stroke-width="2" />
  <g transform="translate(400, 250)">
    <circle r="92" fill="${ACCENT_SOFT}" opacity="0.5" />
    <circle r="70" fill="none" stroke="${ACCENT}" stroke-width="2" stroke-dasharray="4 6" />
    <g>${icon}</g>
  </g>
  <text x="400" y="410" text-anchor="middle" font-family="Arial, sans-serif" font-size="17" letter-spacing="2" fill="${MUTED}">${tag.toUpperCase()}</text>
  <text x="400" y="450" text-anchor="middle" font-family="Arial, sans-serif" font-size="28" font-weight="700" fill="${INK}">${title}</text>
  <text x="400" y="480" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" fill="${MUTED}">${footer}</text>
</svg>`;
}

function componentsShell({ title, count }) {
  const cols = 4;
  const size = 46;
  const gap = 16;
  const totalW = cols * size + (cols - 1) * gap;
  const startX = 400 - totalW / 2;
  let squares = "";
  for (let i = 0; i < Math.min(count, 8); i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = startX + col * (size + gap);
    const y = 210 + row * (size + gap);
    squares += `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="8" fill="${ACCENT_SOFT}" stroke="${ACCENT}" stroke-width="2"/>`;
  }
  return `<svg width="800" height="600" viewBox="0 0 800 600" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <pattern id="grid2" width="22" height="22" patternUnits="userSpaceOnUse">
      <circle cx="1" cy="1" r="1" fill="${GRID}" />
    </pattern>
  </defs>
  <rect width="800" height="600" fill="${BG}" />
  <rect width="800" height="600" fill="url(#grid2)" />
  <rect x="24" y="24" width="752" height="552" rx="20" fill="#ffffff" stroke="${GRID}" stroke-width="2" />
  <text x="400" y="150" text-anchor="middle" font-family="Arial, sans-serif" font-size="17" letter-spacing="2" fill="${MUTED}">BILL OF MATERIALS</text>
  ${squares}
  <text x="400" y="450" text-anchor="middle" font-family="Arial, sans-serif" font-size="24" font-weight="700" fill="${INK}">${title}</text>
  <text x="400" y="478" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" fill="${MUTED}">Components included in this kit</text>
</svg>`;
}

mkdirSync(path.join(publicDir, "images", "products"), { recursive: true });
mkdirSync(path.join(publicDir, "images", "categories"), { recursive: true });
mkdirSync(path.join(publicDir, "logo"), { recursive: true });

for (const category of categories) {
  const icon = CATEGORY_ICONS[category.slug] ?? CATEGORY_ICONS.arduino;
  const svg = shell({ title: category.name, tag: "Category", icon, footer: "ProtoNest Kits" });
  writeFileSync(path.join(publicDir, category.imageUrl.replace(/^\//, "")), svg);
}

for (const product of products) {
  const icon = CATEGORY_ICONS[product.categorySlug] ?? CATEGORY_ICONS.arduino;
  const img1 = shell({
    title: product.name,
    tag: product.difficulty,
    icon,
    footer: `SKU ${product.sku}`,
  });
  const img2 = componentsShell({ title: product.name, count: product.bom.length });
  writeFileSync(path.join(publicDir, "images", "products", `${product.slug}-1.svg`), img1);
  writeFileSync(path.join(publicDir, "images", "products", `${product.slug}-2.svg`), img2);
}

const heroSvg = `<svg width="1600" height="900" viewBox="0 0 1600 900" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <pattern id="gridHero" width="26" height="26" patternUnits="userSpaceOnUse">
      <circle cx="1" cy="1" r="1.3" fill="${GRID}" />
    </pattern>
    <linearGradient id="fade" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${ACCENT_SOFT}" stop-opacity="0.6"/>
      <stop offset="100%" stop-color="${BG}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="1600" height="900" fill="${BG}" />
  <rect width="1600" height="900" fill="url(#gridHero)" />
  <rect width="1600" height="900" fill="url(#fade)" />
  <g stroke="${ACCENT}" stroke-width="2" fill="none" opacity="0.5">
    <path d="M 120 700 L 320 700 L 320 560 L 520 560" />
    <path d="M 1480 200 L 1300 200 L 1300 340 L 1120 340" />
    <circle cx="520" cy="560" r="6" fill="${ACCENT}"/>
    <circle cx="1120" cy="340" r="6" fill="${ACCENT}"/>
  </g>
</svg>`;
writeFileSync(path.join(publicDir, "images", "hero.svg"), heroSvg);

const logoSvg = `<svg width="220" height="48" viewBox="0 0 220 48" xmlns="http://www.w3.org/2000/svg">
  <rect x="0" y="6" width="36" height="36" rx="9" fill="${ACCENT}" />
  <path d="M10 24 L17 24 L20 15 L26 33 L29 24 L38 24" stroke="#ffffff" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(-2,0)"/>
  <text x="48" y="31" font-family="Arial, sans-serif" font-size="21" font-weight="700" fill="${INK}">ProtoNest</text>
</svg>`;
writeFileSync(path.join(publicDir, "logo", "logo.svg"), logoSvg);

console.log(`Generated ${products.length * 2} product images, ${categories.length} category images, 1 hero, 1 logo.`);
