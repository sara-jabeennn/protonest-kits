# ProtoNest Kits

**Build Beyond the Tutorial.**

ProtoNest Kits is a full-stack STEM e-commerce platform built with Next.js, TypeScript, PostgreSQL, and Prisma. Its BOM-based inventory engine calculates kit availability from shared electronic components and processes orders transactionally to maintain accurate stock across the catalogue.

Customers browse and buy complete Arduino, ESP32, Raspberry Pi, and robotics project kits. Administrators manage the catalogue, shared component inventory, and orders from a dedicated admin panel. Everything — catalogue browsing, cart, checkout, inventory deduction, and admin management — runs inside a single Next.js App Router application.

---

## Table of contents

- [Main differentiator: BOM-based inventory](#main-differentiator-bom-based-inventory)
- [Feature list](#feature-list)
- [Design system](#design-system)
- [Technology stack](#technology-stack)
- [Architecture](#architecture)
- [Database & BOM explanation](#database--bom-explanation)
- [Screenshots](#screenshots)
- [Local setup](#local-setup)
- [Environment variables](#environment-variables)
- [Prisma migrations](#prisma-migrations)
- [Seeding the database](#seeding-the-database)
- [Development](#development)
- [Testing](#testing)
- [Deployment](#deployment-vercel--neon)
- [Demo credentials](#demo-credentials)
- [Known limitations](#known-limitations)
- [Future improvements](#future-improvements)

---

## Main differentiator: BOM-based inventory

Unlike a typical store that tracks one stock number per product, ProtoNest Kits tracks inventory at the **component** level. Every kit has a Bill of Materials (BOM) — the components and quantities required to build one unit — and the same component can be shared across many kits (an Arduino Uno might be required by five different kits at once).

A kit's buildable quantity is never stored directly. It is always **calculated** from live component stock:

```
possible units (per component) = floor(component stock / quantity required per kit)
buildable quantity = MIN(possible units) across every required component
```

The component that produces that minimum is the kit's **bottleneck**. When an order is placed, every kit's BOM in the cart is combined into one set of shared component requirements, validated against real stock, and deducted atomically — so ordering two kits that both need an Arduino Uno correctly deducts two Arduino Unos from one pool, not four.

## Feature list

**Customer**
- Register, log in, log out (secure session-based auth)
- Browse, search, filter (category / difficulty / technology / price / in-stock), sort, and paginate the catalogue
- Product detail pages with image gallery, specs, BOM, learning outcomes, and calculated buildable quantity
- Persistent server-side cart with buildable-quantity-aware quantity limits
- Checkout with Cash on Delivery, server-recalculated pricing, and live inventory validation
- Order history, order detail, and a visual order-status timeline
- Profile editing

**Admin**
- Dashboard with real aggregated revenue, order, and inventory statistics (no hard-coded numbers)
- Product CRUD with a visual BOM editor (select components + quantities per kit) and a live buildable-quantity preview
- Category CRUD
- Component CRUD with inventory adjustments and a full inventory movement history per component
- Inventory & Bottleneck screen: low-stock components, kits affected, and a kit-availability table with bottleneck detail
- Order management: search/filter, full detail view, and status changes restricted to a valid state machine
- Customer list and contact-message inbox

## Design system

ProtoNest Kits uses a dark, premium "engineering workspace" visual language: a near-black
charcoal/navy base, elevated surface panels, an electric-blue accent, and green/amber/red
reserved strictly for stock and order-status states. The entire theme is driven by CSS custom
properties in `src/app/globals.css` (mapped into Tailwind via `@theme inline`), so components
never hard-code colors — they use semantic classes like `bg-surface`, `text-muted`, `bg-accent`,
`bg-success-bg`. Since real product photography isn't available, every product visual is a
generated, category-themed dark composition (circuit-grid background, glowing icon medallion,
category accent) rendered by `ProductMedia`/`ProductVisual` rather than a placeholder image box.

## Technology stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack, Server Actions, Route Handlers) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS v4 |
| Database | PostgreSQL (Neon in production, local Postgres/Docker in development) |
| ORM | Prisma 6 |
| Validation | Zod |
| Auth | Custom secure session-based auth (bcrypt-hashed passwords, HTTP-only signed session cookies backed by a `Session` table) |
| Charts | Recharts |
| Testing | Vitest (unit + integration against a real Postgres test database) + Playwright (manual E2E smoke script) |
| Deployment target | Vercel |
| Payment (v1) | Cash on Delivery |

> **Why Prisma 6, not 7:** Prisma 7 (current npm `latest` at the time this project was built) introduces a new `prisma.config.ts` + driver-adapter architecture. Prisma 6.19 was pinned deliberately to keep the standard `datasource { url = env(...) }` schema and `new PrismaClient()` usage the brief describes, avoiding an unrelated architecture migration mid-project.
>
> **Why a custom session instead of Auth.js:** the brief allows either. A small `Session` table + HTTP-only cookie (see `src/lib/auth.ts`) keeps the auth surface fully auditable, avoids taking on a new major-version dependency on a very new Next.js release, and makes "sign out everywhere" trivial (delete the session row).

## Architecture

```text
Browser
   |
   v
Next.js on Vercel
   |- (store) route group: customer frontend (Server Components)
   |- admin route group: admin frontend, protected server-side
   |- Server Actions: auth, cart, checkout, admin CRUD, order status
   |- proxy.ts: lightweight UX-only redirect for /account and /admin
   |
   v
Prisma ORM
   |
   v
PostgreSQL (Neon)
```

Every mutation that matters — checkout, price calculation, role checks, inventory validation/deduction, order creation, order status transitions — executes on the server inside a Server Action or the services under `src/services/`. `proxy.ts` (Next 16's renamed `middleware.ts`) only redirects based on cookie *presence* for UX; real authorization is re-checked on every request via `requireUser()` / `requireAdmin()` in `src/lib/auth.ts`, which validate the session against the database.

### Project structure

```text
src/
├── app/
│   ├── (store)/        customer-facing pages (shares navbar/footer layout)
│   ├── admin/           protected admin panel (own sidebar/topbar layout)
│   ├── layout.tsx, not-found.tsx, error.tsx
│   └── proxy.ts
├── components/
│   ├── ui/              generic primitives (Button, Card, Form fields, ...)
│   ├── store/           customer-facing components
│   └── admin/           admin-panel components
├── features/            server actions grouped by domain (auth, cart, checkout, account, contact, admin/*)
├── services/            business logic: inventory, order, cart, catalogue, dashboard
├── lib/                 db client, auth/session, utils, zod validation schemas
└── types/               shared TypeScript types
prisma/
├── schema.prisma
├── seed.ts, seed-data.ts
└── migrations/
tests/
├── unit/                pure-function tests (no DB)
└── integration/          real-database tests (transactions, cancellation, ownership)
```

### The buildable-quantity service

All BOM/inventory math lives in `src/services/inventory.service.ts`, per the brief's suggested API:

`getProductBuildableQuantity`, `getProductsBuildableQuantities` (grouped, N+1-safe), `getProductBottleneck`, `getCombinedComponentRequirements`, `validateComponentAvailability`, `deductComponentsForOrder`, `restoreComponentsForCancelledOrder`, `getLowStockComponents`, `getAffectedProductsForComponent`.

### The checkout transaction

`src/services/order.service.ts#createOrderFromCart` runs entirely inside one `prisma.$transaction`:

1. Load the cart and every cart product.
2. Reject if any product is inactive.
3. Recalculate every price from the current `Product.price` (client-supplied prices are never trusted).
4. Combine BOM requirements across the whole cart by shared component.
5. Validate availability; fail fast with a clear error if insufficient.
6. Create the order, order items (price snapshots), and per-item `OrderItemComponent` snapshots (used later for exact cancellation restoration).
7. Atomically deduct each component with a `WHERE stockQuantity >= required` guarded update — if a concurrent checkout has already consumed the stock, this update matches zero rows and the whole transaction throws and rolls back, surfacing a clear "inventory changed" error.
8. Create `InventoryMovement` records for every deduction.
9. Clear the cart.

Cancelling an order (`updateOrderStatus(..., "CANCELLED")`) atomically flips `Order.inventoryRestored` from `false → true` (a guarded `updateMany`) before restoring stock, so a duplicate cancellation request can never double-restore inventory. Status transitions are restricted to the state machine in `src/lib/validations/order.ts`.

## Database & BOM explanation

See `prisma/schema.prisma` for the full model. Key relationships:

- **Product ↔ Component** via **ProductComponent** (the BOM), with `quantityRequired` and a `(productId, componentId)` unique constraint.
- **Component.stockQuantity** is the single source of truth for physical stock; it is never edited directly by an order — every change is mediated by `deductComponentsForOrder` / `restoreComponentsForCancelledOrder` / admin inventory adjustments, each of which also writes an **InventoryMovement** row (`PURCHASE`, `ORDER_DEDUCTION`, `CANCELLATION_RESTORE`, or `MANUAL_ADJUSTMENT`).
- **OrderItemComponent** snapshots exactly which components (and how many) an order item consumed, so cancellations restore the *exact* historical quantities even if a product's BOM changes later.
- **Order.inventoryRestored** is the idempotency guard described above.

## Screenshots

| | |
|---|---|
| Home | ![Home](docs/screenshots/home.png) |
| Catalogue | ![Catalogue](docs/screenshots/catalogue.png) |
| Product detail | ![Product detail](docs/screenshots/product-detail.png) |
| Checkout | ![Checkout](docs/screenshots/checkout.png) |
| Admin dashboard | ![Admin dashboard](docs/screenshots/admin-dashboard.png) |
| Admin inventory & bottlenecks | ![Admin inventory](docs/screenshots/admin-inventory.png) |

## Local setup

### Prerequisites

- Node.js 20.9+ and npm
- A PostgreSQL database (local Postgres, Docker, or a free [Neon](https://neon.tech) project)

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

```bash
cp .env.example .env.local
```

Fill in `DATABASE_URL` (see below) and the other variables. See [Environment variables](#environment-variables) for details.

If you don't have Postgres installed locally, the quickest option is Docker:

```bash
docker run -d --name protonest-postgres \
  -e POSTGRES_USER=protonest -e POSTGRES_PASSWORD=protonest_dev_pw -e POSTGRES_DB=protonest_kits \
  -p 5433:5432 postgres:16-alpine
```

```
DATABASE_URL="postgresql://protonest:protonest_dev_pw@localhost:5433/protonest_kits?schema=public"
```

### 3. Run migrations

```bash
npx prisma migrate dev
```

### 4. Seed the database

```bash
npm run db:seed
```

### 5. Start the dev server

```bash
npm run dev
```

Visit `http://localhost:3000`.

## Environment variables

See `.env.example` for the full list with placeholder values. Never commit a real `.env` / `.env.local` file — `.gitignore` already excludes `.env*` except `.env.example`.

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string (Neon in production) |
| `SESSION_SECRET` | Reserved for future signed-cookie use; keep it a long random string |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | Image hosting — optional in development; the storefront falls back to the generated placeholder SVGs under `public/images/` when unset |
| `ADMIN_SEED_EMAIL` / `ADMIN_SEED_PASSWORD` / `ADMIN_SEED_NAME` | Used only by `prisma/seed.ts` to create the initial admin account |
| `NEXT_PUBLIC_SITE_URL` | Public base URL, used for absolute links |

## Prisma migrations

```bash
npx prisma migrate dev --name <migration-name>   # create + apply a migration in development
npx prisma migrate deploy                         # apply pending migrations in production
npx prisma studio                                 # browse the database visually
```

## Seeding the database

```bash
npm run db:seed
```

This creates:
- 5 categories, 22 shared components, and 12 fully-specified product kits with realistic BOMs (mirroring the brief's worked examples, e.g. the Robotics Car Kit's chassis bottleneck)
- One admin account (from `ADMIN_SEED_*` env vars)
- 3 demo customer accounts
- A handful of historical orders across every status (including a cancelled one, to demonstrate inventory restoration) so the admin dashboard and best-seller sorting show real, non-trivial data
- A sample contact message

The seed script is safe to re-run: catalogue data is upserted, and historical order simulation is skipped if orders already exist.

## Development

```bash
npm run dev         # start the dev server (Turbopack)
npm run lint         # ESLint
npm run typecheck    # tsc --noEmit
npm run build        # production build
npm run start        # run the production build
```

## Testing

```bash
npm run test         # run unit + integration tests once
npm run test:watch   # watch mode
```

Integration tests run against a **separate** database (`protonest_kits_test`, configured via `.env.test`) — a setup guard refuses to run if `DATABASE_URL` doesn't point at it, so tests can never touch development data. Create it once:

```bash
# Using the docker container from the setup steps above:
docker exec protonest-postgres psql -U protonest -d protonest_kits -c "CREATE DATABASE protonest_kits_test;"
DATABASE_URL="postgresql://protonest:protonest_dev_pw@localhost:5433/protonest_kits_test?schema=public" npx prisma migrate deploy
```

Coverage includes:
- **Unit:** buildable-quantity calculation and bottleneck identification (including the brief's worked examples), combined BOM requirement aggregation, order-status transition rules, shipping/pricing helpers.
- **Integration (real Postgres, real transactions):** checkout succeeds and deducts combined stock correctly; checkout fails with a clear error and creates zero rows when stock is insufficient; a partially-insufficient BOM deducts nothing at all; two concurrent checkouts racing the same limited stock resolve to exactly one success and stock never goes negative; order cancellation restores inventory exactly once even under a duplicate request; the full `PENDING → ... → DELIVERED` path and an invalid transition are both verified.

A one-off Playwright script (`scripts/e2e-smoke.mjs`) also drives a real Chromium browser through the full golden path (register → browse/filter → product detail → cart → checkout → order confirmation → account order history → admin login → admin order status change → inventory view) against the dev server; it isn't part of the automated `npm test` run.

## Deployment (Vercel + Neon)

1. Create a [Neon](https://neon.tech) Postgres project and copy its pooled connection string.
2. Push this repository to GitHub and import it into [Vercel](https://vercel.com).
3. In the Vercel project's environment variables, set `DATABASE_URL` (Neon), `ADMIN_SEED_*`, `NEXT_PUBLIC_SITE_URL` (your production URL), and Cloudinary variables if using real image hosting.
4. Run migrations against the production database once, from your machine or a one-off script:
   ```bash
   DATABASE_URL="<neon-connection-string>" npx prisma migrate deploy
   DATABASE_URL="<neon-connection-string>" npm run db:seed
   ```
5. Deploy. Vercel builds the Next.js app (frontend, admin panel, Server Actions, and Route Handlers) as a single deployment — no separate backend service is needed.
6. Visit the deployed URL in an incognito window to verify a clean first load.

**Live URL:** _add your deployed Vercel URL here after deploying._

## Demo credentials

These are the credentials created by `prisma/seed.ts` for local development (defaults if you don't override `ADMIN_SEED_*` in `.env.local`). **Change these before deploying anywhere public.**

| Role | Email | Password |
|---|---|---|
| Admin | `admin@protonestkits.com` | `Admin123!Change` |
| Customer | `ayesha.khan@example.com` | `Customer123!` |

## Known limitations

- Payment is Cash on Delivery only (per v1 scope).
- Product photography isn't available yet, so product cards and gallery slots render a designed, category-themed dark visual (`ProductMedia`/`ProductVisual`, see `src/components/store/product-visual.tsx`) instead of a photo. The moment a product's `images` field is set to a real (non-`/images/...`) URL — e.g. a Cloudinary upload — that component automatically renders the real photo instead, with no layout changes required.
- Cloudinary is wired into environment configuration but the admin panel currently accepts image **paths/URLs** rather than a live upload widget.
- No automated CI pipeline is configured in this repository (tests/lint/build are run manually per the commands above).

## Future improvements

Deferred deliberately per the project brief, to keep v1 small and complete rather than large and half-finished: wishlist, reviews/ratings, coupons, a project-finder quiz, product comparison, online card payment, social login, email notifications, PDF invoices, CSV export, multiple saved addresses, product variants, subscriptions, AI recommendations, multi-vendor support, live chat.
