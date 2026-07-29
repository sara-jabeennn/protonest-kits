import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const url = process.argv[2] ?? "http://localhost:3000/";
const name = process.argv[3] ?? "shot";
const width = Number(process.argv[4] ?? 1440);
mkdirSync("scripts/.qa", { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width, height: 900 } });
await page.goto(url, { waitUntil: "networkidle" });
await page.waitForTimeout(600);
await page.screenshot({ path: `scripts/.qa/${name}.png`, fullPage: true });
await browser.close();
console.log(`saved scripts/.qa/${name}.png`);
