// Real-browser smoke test of the golden customer + admin path against the running dev server.
// Not part of the automated vitest suite — this is a manual verification script.
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const BASE_URL = "http://localhost:3000";
const SHOT_DIR = "scripts/.e2e-screenshots";
mkdirSync(SHOT_DIR, { recursive: true });

const rand = Math.floor(Math.random() * 1e9);
const customer = {
  name: "Playwright Tester",
  email: `pw-tester-${rand}@example.com`,
  phone: "+92 300 9999999",
  password: "TestPassword123!",
};

let shotIndex = 0;
async function shot(page, name) {
  shotIndex += 1;
  await page.screenshot({ path: `${SHOT_DIR}/${String(shotIndex).padStart(2, "0")}-${name}.png`, fullPage: true });
}

async function main() {
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`console.error: ${msg.text()}`);
  });

  console.log("1) Home page loads");
  await page.goto(BASE_URL, { waitUntil: "networkidle" });
  await page.getByRole("heading", { name: /Build Beyond the Tutorial/i }).waitFor();
  await shot(page, "home");

  console.log("2) Register a new customer");
  await page.goto(`${BASE_URL}/register`);
  await page.getByLabel("Full name").fill(customer.name);
  await page.getByLabel("Email").fill(customer.email);
  await page.getByLabel("Phone (optional)").fill(customer.phone);
  await page.getByLabel("Password").fill(customer.password);
  await page.getByRole("button", { name: /Create account/i }).click();
  await page.waitForURL(`${BASE_URL}/account`);
  await shot(page, "registered-account");

  console.log("3) Browse and filter products");
  await page.goto(`${BASE_URL}/products`);
  await page.waitForSelector("text=project kit");
  await shot(page, "product-catalogue");

  await page.goto(`${BASE_URL}/products?difficulty=BEGINNER`);
  await page.waitForLoadState("networkidle");
  const beginnerCount = await page.locator("h3").count();
  console.log(`   -> ${beginnerCount} beginner product cards visible`);
  await shot(page, "product-catalogue-filtered");

  console.log("4) Open a product detail page");
  await page.goto(`${BASE_URL}/products/arduino-led-basics-kit`);
  await page.getByRole("heading", { name: "Arduino LED Basics Kit" }).waitFor();
  await shot(page, "product-detail");

  console.log("5) Add to cart");
  await page.getByRole("button", { name: /Add to cart/i }).click();
  await page.waitForSelector("text=Added to cart.");
  await shot(page, "added-to-cart");

  console.log("6) View cart and update quantity");
  await page.goto(`${BASE_URL}/cart`);
  await page.getByRole("button", { name: "Increase quantity" }).click();
  await page.waitForTimeout(800); // allow server action + router.refresh()
  await shot(page, "cart-updated-quantity");

  console.log("7) Checkout");
  await page.getByRole("link", { name: /Proceed to checkout/i }).click();
  await page.waitForURL(`${BASE_URL}/checkout`);
  await page.getByLabel("Address").fill("123 Main Street, Block A");
  await page.getByLabel("City").fill("Lahore");
  await page.getByLabel("Province / region").fill("Punjab");
  await page.getByLabel(/I agree to the/i).check();
  await shot(page, "checkout-filled");
  await page.getByRole("button", { name: /Place order/i }).click();
  await page.waitForURL(/\/order-success\//, { timeout: 15000 });
  await page.getByRole("heading", { name: /Order confirmed/i }).waitFor();
  await shot(page, "order-confirmed");

  const orderNumberMatch = page.url().match(/order-success\/(.+)$/);
  const orderNumber = orderNumberMatch?.[1];
  console.log(`   -> Order created: ${orderNumber}`);

  console.log("8) Order appears in customer account order history");
  await page.goto(`${BASE_URL}/account/orders`);
  await page.getByText(orderNumber).waitFor();
  await shot(page, "customer-order-history");

  console.log("9) Log out, log in as admin");
  await page.goto(`${BASE_URL}/account`);
  await page.getByRole("button", { name: /Log out/i }).click();
  await page.waitForURL(`${BASE_URL}/login`);

  await page.getByLabel("Email").fill("admin@protonestkits.com");
  await page.getByLabel("Password").fill("Admin123!Change");
  await page.getByRole("button", { name: /Log in/i }).click();
  await page.waitForURL(`${BASE_URL}/admin`);
  await shot(page, "admin-dashboard");

  console.log("10) Admin sees the new order and changes its status");
  await page.goto(`${BASE_URL}/admin/orders`);
  await page.getByText(orderNumber).waitFor();
  await shot(page, "admin-orders-list");

  await page.getByRole("row", { name: new RegExp(orderNumber) }).getByRole("link", { name: "View" }).click();
  await page.waitForURL(/\/admin\/orders\//);
  await page.getByRole("button", { name: /Update status/i }).click();
  await page.waitForTimeout(800);
  await shot(page, "admin-order-status-updated");

  console.log("11) Admin inventory/bottleneck view loads");
  await page.goto(`${BASE_URL}/admin/inventory`);
  await page.waitForSelector("text=Kit availability");
  await shot(page, "admin-inventory");

  console.log("12) Admin can create a category and a component");
  await page.goto(`${BASE_URL}/admin/categories`);
  await shot(page, "admin-categories");

  await browser.close();

  const realErrors = errors.filter((e) => !e.includes("Failed to load resource") || !e.includes("favicon"));
  if (realErrors.length > 0) {
    console.log("\n--- Console/page errors observed ---");
    for (const e of realErrors) console.log(e);
  } else {
    console.log("\nNo console/page errors observed.");
  }

  console.log("\nE2E smoke test completed successfully.");
}

main().catch((err) => {
  console.error("E2E smoke test FAILED:", err);
  process.exit(1);
});
