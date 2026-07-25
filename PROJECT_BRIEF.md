# ProtoNest Kits — Full-Stack E-Commerce Project Brief

## 1. Project Identity

**Project name:** ProtoNest Kits  
**Tagline:** Build Beyond the Tutorial  
**Project type:** Full-stack e-commerce web application  
**Niche:** STEM, electronics, robotics, IoT, and programming project kits  
**Primary market:** Students, beginners, hobbyists, and makers  
**Display currency:** PKR  
**Repository/project folder name:** `protonest-kits`

ProtoNest Kits is an original e-commerce platform where customers can browse and purchase complete STEM project kits. Unlike a normal store that stores a simple stock number for every kit, ProtoNest Kits manages inventory at the **component level**.

For example, an Arduino Uno may be used in several products. When one kit is ordered, its required components are deducted from shared component inventory. The buildable availability of every affected kit must then reflect the updated component stock.

The project must look and behave like a believable production-style e-commerce application, not a landing page, template clone, or frontend demonstration.

---

## 2. Main Technical Differentiator

### Bill of Materials-Based Inventory

Every kit has a Bill of Materials (BOM), which defines the components and quantities required to assemble one unit.

Example:

**Smart Parking System Kit**
- 1 Arduino Uno
- 2 HC-SR04 ultrasonic sensors
- 3 LEDs
- 1 buzzer
- 1 breadboard
- 1 jumper-wire pack

**Robotics Car Kit**
- 1 Arduino Uno
- 1 HC-SR04 ultrasonic sensor
- 2 DC motors
- 1 L298N motor driver
- 1 chassis
- 1 jumper-wire pack

The same component can belong to several kits.

### Buildable Quantity

A kit's available quantity must be derived from its component stock.

For every required component:

`possible units = floor(component stock / quantity required per kit)`

The kit's final buildable quantity is the minimum possible quantity among all required components.

Example:

- Arduino Uno: 20 available, 1 required → 20 possible kits
- HC-SR04: 15 available, 1 required → 15 possible kits
- DC motors: 18 available, 2 required → 9 possible kits
- Chassis: 7 available, 1 required → 7 possible kits

The kit's buildable quantity is **7**, and the chassis is its bottleneck component.

Do not store kit availability as a manually editable independent stock value. It must be calculated from the BOM and current component inventory.

---

## 3. Required Technology Stack

Use the following stack unless a genuine technical incompatibility is discovered:

- **Framework:** Next.js using the App Router
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Database:** PostgreSQL
- **Database hosting:** Neon
- **ORM:** Prisma
- **Validation:** Zod
- **Authentication:** Auth.js, or a secure session-based implementation
- **Password hashing:** bcrypt or argon2
- **Image hosting:** Cloudinary
- **Deployment:** Vercel
- **Payment method for v1:** Cash on Delivery
- **Package manager:** npm

Do not create a separate Express backend. The Next.js application must contain both the frontend and backend through Server Components, Server Actions, and/or Route Handlers.

Important operations such as checkout, price calculation, role checks, inventory validation, inventory deduction, and order creation must execute on the server.

---

## 4. Deployment Architecture

The complete Next.js project will be deployed on Vercel.

Vercel will host:

- Customer-facing pages
- Admin pages
- Server-rendered pages
- Route Handlers/API endpoints
- Server Actions
- Authentication logic
- Checkout and inventory logic

The backend deployed through Next.js will connect to PostgreSQL hosted on Neon through Prisma.

Architecture:

```text
Browser
   |
   v
Next.js on Vercel
   |- Customer frontend
   |- Admin frontend
   |- Server Actions
   |- Route Handlers
   |- Authentication
   |- Checkout and inventory services
   |
   v
Prisma ORM
   |
   v
PostgreSQL hosted on Neon
```

---

## 5. User Roles

### Customer

A customer can:

- Register
- Log in and log out
- Browse products
- Search, filter, sort, and paginate products
- View product details
- Add products to cart
- Update cart quantities
- Remove products from cart
- Complete checkout using Cash on Delivery
- View order history
- View order details and status
- Edit basic profile information

### Administrator

An administrator can:

- Access protected admin routes
- View dashboard statistics
- Create, edit, archive, and view products
- Create and manage categories
- Create and manage components
- Change component inventory
- Assign components and required quantities to kits
- View calculated buildable quantities
- View bottleneck components
- View low-stock warnings
- View and manage customer orders
- Change valid order statuses
- View customers
- View contact messages

All admin access must be protected on the server. Hiding links in the frontend is not sufficient.

---

## 6. Core Pages

### Public and Customer Pages

- `/` — Home
- `/products` — Product catalogue
- `/products/[slug]` — Product details
- `/cart` — Shopping cart
- `/checkout` — Checkout
- `/order-success/[orderNumber]` — Confirmation
- `/login` — Login
- `/register` — Registration
- `/account` — Customer account overview
- `/account/orders` — Order history
- `/account/orders/[orderNumber]` — Order details
- `/about` — About ProtoNest Kits
- `/contact` — Contact form
- `/privacy` — Privacy policy
- `/terms` — Terms and conditions
- `/shipping-returns` — Shipping and return information
- Custom 404 and error pages

### Admin Pages

- `/admin` — Dashboard
- `/admin/products`
- `/admin/products/new`
- `/admin/products/[id]/edit`
- `/admin/categories`
- `/admin/components`
- `/admin/inventory`
- `/admin/orders`
- `/admin/orders/[id]`
- `/admin/customers`
- `/admin/messages`

Use a separate admin layout with a sidebar, top bar, mobile navigation, and protected access.

---

## 7. Customer Website Requirements

### Home Page

Include:

- Professional hero section
- Clear shop call-to-action
- Featured product kits
- Category cards
- Beginner, intermediate, and advanced project sections
- “How it works” section
- Benefits/value proposition
- Best-selling or popular kits
- Final call-to-action

Avoid excessive sections, animations, gradients, or generic filler.

### Product Catalogue

Must support server-side or database-backed:

- Keyword search
- Category filtering
- Difficulty filtering
- Technology filtering
- Price range filtering
- In-stock/buildable filter
- Sorting by newest
- Sorting by price
- Sorting by popularity where real order data exists
- Pagination
- Clear-all-filters action
- Empty state
- Loading state
- Error state

Filters should be reflected in URL search parameters where practical.

### Product Details

Display:

- Product name
- Slug
- Image gallery
- Current price
- Optional compare-at price
- Category
- Difficulty
- Estimated build time
- Short description
- Full description
- Technologies used
- Learning outcomes
- Components included
- Technical specifications
- Calculated buildable quantity
- Stock status
- Quantity selector
- Add-to-cart action
- Related products
- Helpful shipping information

Do not expose internal component purchase costs or sensitive admin information.

### Cart

The cart must support:

- Add item
- Update quantity
- Remove item
- Persist cart for the session/user
- Prevent invalid or negative quantities
- Validate maximum buildable quantity
- Recalculate totals
- Empty-cart state
- Continue-shopping action
- Checkout action

Never trust price values sent by the browser. Prices must be fetched and recalculated on the server during checkout.

### Checkout

Collect:

- Customer full name
- Email
- Phone
- Address line
- City
- Province/region
- Postal code where applicable
- Optional order notes

Display:

- Items
- Quantities
- Subtotal
- Shipping fee
- Grand total
- Cash on Delivery method
- Terms acceptance

Checkout must use server-side validation.

---

## 8. Transactional Order and Inventory Rules

Order creation is the most important backend operation.

It must:

1. Require an authenticated customer.
2. Validate all checkout fields.
3. Load every cart product from the database.
4. Confirm each product is active.
5. Recalculate all prices on the server.
6. Load the BOM for every kit in the cart.
7. Combine shared component requirements across the whole cart.
8. Verify sufficient component stock exists.
9. Create the order.
10. Create order items using price snapshots.
11. Deduct all required component quantities.
12. Create inventory movement records.
13. Clear the cart.
14. Commit all important database changes together.

Use a PostgreSQL/Prisma transaction.

If any validation or stock update fails, the order and stock changes must roll back.

Do not allow stock to become negative.

Return a clear “inventory changed” error if another customer consumes required stock before checkout finishes.

### Example Combined Requirement

A cart contains:

- 2 Robotics Car Kits
- 1 Smart Parking Kit

If both use Arduino Uno:

- Robotics Car Kit requires 1 each → 2 Arduino Unos
- Smart Parking Kit requires 1 → 1 Arduino Uno
- Total required from inventory → 3 Arduino Unos

Requirements must be grouped before validation and deduction.

---

## 9. Order Status State Machine

Use these statuses:

- `PENDING`
- `CONFIRMED`
- `PROCESSING`
- `SHIPPED`
- `DELIVERED`
- `CANCELLED`

Only allow sensible transitions:

- PENDING → CONFIRMED
- PENDING → CANCELLED
- CONFIRMED → PROCESSING
- CONFIRMED → CANCELLED
- PROCESSING → SHIPPED
- SHIPPED → DELIVERED

Do not allow arbitrary backwards transitions.

For v1, inventory is deducted when an order is created.

If an eligible order is cancelled before shipment, restore its component inventory inside a transaction and create corresponding inventory movement records. Ensure inventory is restored only once.

---

## 10. Suggested Prisma Data Model

Design and review the Prisma schema before building UI pages.

Suggested models:

### User

- id
- name
- email
- passwordHash
- role: CUSTOMER or ADMIN
- phone
- createdAt
- updatedAt

### Category

- id
- name
- slug
- description
- imageUrl
- isActive
- createdAt
- updatedAt

### Product

- id
- name
- slug
- sku
- shortDescription
- description
- price
- compareAtPrice optional
- categoryId
- difficulty
- estimatedBuildHours
- technologies
- learningOutcomes
- specifications
- images
- isFeatured
- isActive
- createdAt
- updatedAt

Use normalised models instead of JSON where relationships or querying matter. JSON fields may be used carefully for flexible display-only specifications.

### Component

- id
- name
- sku
- description
- stockQuantity
- reorderLevel
- unit
- costPrice optional
- imageUrl optional
- isActive
- createdAt
- updatedAt

### ProductComponent

Junction/BOM model:

- id
- productId
- componentId
- quantityRequired

Add a unique constraint on `(productId, componentId)`.

### Cart

- id
- userId
- createdAt
- updatedAt

### CartItem

- id
- cartId
- productId
- quantity

Add a unique constraint on `(cartId, productId)`.

### Order

- id
- orderNumber
- userId
- status
- customerName
- email
- phone
- addressLine
- city
- province
- postalCode optional
- notes optional
- subtotal
- shippingFee
- total
- paymentMethod
- createdAt
- updatedAt

### OrderItem

Store immutable snapshots:

- id
- orderId
- productId optional
- productName
- productSku
- unitPrice
- quantity
- lineTotal

### OrderItemComponent

Recommended for reliable cancellation/restoration:

- id
- orderItemId
- componentId
- componentName
- quantityUsed

This saves the exact component quantities consumed by an order item.

### InventoryMovement

- id
- componentId
- type: PURCHASE, ORDER_DEDUCTION, CANCELLATION_RESTORE, MANUAL_ADJUSTMENT
- quantityChange
- previousQuantity
- newQuantity
- orderId optional
- note optional
- performedByUserId optional
- createdAt

### ContactMessage

- id
- name
- email
- subject
- message
- status: NEW, READ, RESOLVED
- createdAt
- updatedAt

Add indexes where useful, especially for:

- Product slug
- Product categoryId
- Product isActive
- Component stockQuantity
- Order userId
- Order status
- Order createdAt
- InventoryMovement componentId

---

## 11. Buildable Quantity Service

Create a reusable server-side inventory service rather than repeating logic in pages.

Suggested functions:

```ts
getProductBuildableQuantity(productId)
getProductsBuildableQuantities(productIds)
getProductBottleneck(productId)
getCombinedComponentRequirements(cartItems)
validateComponentAvailability(requirements)
deductComponentsForOrder(requirements, orderId, tx)
restoreComponentsForCancelledOrder(orderId, tx)
getLowStockComponents()
getAffectedProductsForComponent(componentId)
```

Do not query separately for every product where a grouped query can be used. Avoid obvious N+1 query patterns.

---

## 12. Admin Dashboard Requirements

Show real data from the database:

- Total revenue from non-cancelled orders
- Total orders
- Pending orders
- Total customers
- Active products
- Low-stock components
- Recent orders
- Top-selling products
- Revenue over time
- Orders by status

Charts must use real aggregated data, not hard-coded demo values.

### Inventory/Bottleneck Screen

Display:

- Component name
- SKU
- Current stock
- Reorder level
- Status
- Number of kits affected
- Restock/update action

Display a kit availability table:

- Kit
- Calculated buildable quantity
- Bottleneck component
- Required quantity of bottleneck
- Bottleneck stock
- Status

An optional advanced insight may show which kits gain availability when a component is restocked, but do not delay the core project for it.

---

## 13. Admin CRUD Expectations

### Products

Admin can:

- Create product
- Edit product
- Archive/deactivate product
- Upload multiple images
- Select category
- Set price
- Set difficulty
- Set technologies
- Set learning outcomes
- Build its BOM by selecting components and quantities
- Preview calculated buildable quantity

Avoid permanent deletion of products already referenced by orders. Use `isActive` or archive behaviour.

### Components

Admin can:

- Create component
- Edit component
- Update inventory
- Set reorder level
- See all kits using the component
- See inventory history

Inventory changes should create `InventoryMovement` records.

### Orders

Admin can:

- Search orders
- Filter by status/date
- View full order details
- Update status through valid transitions
- Cancel eligible orders
- See customer and shipping information
- See item totals and grand total

---

## 14. Design Direction

The visual style should feel like:

**Modern engineering workspace + premium educational brand**

### Suggested Style

- Off-white or very light neutral background
- Charcoal/dark grey text
- One primary accent colour, such as electric blue, teal, or amber
- Consistent card radius and spacing
- Clean typography
- Large, consistent product visuals
- Clear information hierarchy
- Restrained shadows
- Subtle circuit/grid details used sparingly
- Accessible contrast
- Fully responsive layouts

### Avoid

- Copying Amazon, Daraz, Shopify, or another store
- Glassmorphism everywhere
- Excessive neon colours
- Constant motion
- Huge gradients on every section
- Random product image styles
- Overly childish robotics visuals
- Fake claims or fake partner logos
- Decorative dashboards with hard-coded values
- Dark mode in v1

The customer site and admin panel should share the same brand system but use appropriate layouts.

---

## 15. Product Image Direction

Use one consistent visual language for every product.

Preferred direction:

- Clean studio-style or isometric kit renders
- Same background family
- Same image aspect ratio
- Similar angle and lighting
- Clear grouping of the main components
- No visible marketplace watermarks
- No inconsistent scraped imagery

Use placeholder files initially, but build the image system so final images can be replaced without changing page layouts.

Recommended product image aspect ratio: `4:3` or `1:1`. Pick one and keep it consistent.

---

## 16. Initial Product Catalogue

Start with approximately 12 polished kits, not 30 weak products.

### Beginner

1. Arduino LED Basics Kit
2. Smart Night Lamp Kit
3. Digital Temperature Monitor Kit
4. Motion-Activated Alarm Kit

### Intermediate

5. Smart Parking System Kit
6. Bluetooth-Controlled Car Kit
7. IoT Weather Station Kit
8. Automatic Plant Watering Kit

### Advanced

9. Wi-Fi Home Automation Kit
10. Line-Following Robot Kit
11. Environmental Monitoring Station
12. Raspberry Pi Security Camera Kit

Suggested categories:

- Arduino
- Robotics
- Internet of Things
- Raspberry Pi
- Sensors and Automation

Suggested shared components:

- Arduino Uno
- ESP32 development board
- Raspberry Pi
- Breadboard
- Jumper-wire pack
- HC-SR04 ultrasonic sensor
- DHT22 sensor
- PIR motion sensor
- LDR
- LEDs
- Resistor pack
- Buzzer
- Relay module
- Soil-moisture sensor
- Mini water pump
- DC motor
- L298N motor driver
- Robot chassis
- Bluetooth module
- Camera module
- Power adapter
- USB cable

Seed data should be technically believable and internally consistent.

---

## 17. Validation and Error Handling

Implement:

- Client-side validation for good user experience
- Server-side validation as the source of truth
- Zod schemas for forms and server inputs
- Unique email validation
- Unique slug and SKU validation
- Price greater than zero
- Quantity as a positive integer
- BOM quantity as a positive integer
- Component stock not below zero
- Clear authentication errors
- Clear out-of-stock errors
- Proper 404 handling
- Friendly error messages
- Logging without exposing secrets
- Loading and disabled states for submissions
- Protection against duplicate form submissions

Never expose stack traces, database credentials, password hashes, or private environment variables to the browser.

---

## 18. Security Requirements

- Hash passwords
- Use secure sessions
- Use HTTP-only secure cookies where applicable
- Protect admin actions on the server
- Validate every server input
- Do not trust role information supplied by the browser
- Do not trust prices or totals supplied by the browser
- Do not expose Neon or Cloudinary secrets
- Apply rate limiting to authentication/contact endpoints if practical
- Prevent customers from reading other customers' orders
- Prevent mass assignment
- Do not use client-side-only route protection
- Do not allow arbitrary order-status changes
- Keep secrets in `.env.local`
- Include `.env.example` without real secrets
- Add `.env*` appropriately to `.gitignore`

---

## 19. Project Structure

Suggested structure:

```text
protonest-kits/
├── prisma/
│   ├── schema.prisma
│   ├── seed.ts
│   └── migrations/
├── public/
│   ├── images/
│   └── logo/
├── src/
│   ├── app/
│   │   ├── (store)/
│   │   ├── admin/
│   │   ├── api/
│   │   ├── login/
│   │   ├── register/
│   │   ├── layout.tsx
│   │   ├── error.tsx
│   │   └── not-found.tsx
│   ├── components/
│   │   ├── ui/
│   │   ├── store/
│   │   └── admin/
│   ├── features/
│   │   ├── auth/
│   │   ├── cart/
│   │   ├── catalogue/
│   │   ├── checkout/
│   │   ├── inventory/
│   │   └── orders/
│   ├── lib/
│   │   ├── auth.ts
│   │   ├── db.ts
│   │   ├── permissions.ts
│   │   ├── utils.ts
│   │   └── validations/
│   ├── services/
│   │   ├── inventory.service.ts
│   │   ├── order.service.ts
│   │   └── dashboard.service.ts
│   └── types/
├── tests/
├── .env.example
├── .gitignore
├── README.md
├── PROJECT_BRIEF.md
├── package.json
└── tsconfig.json
```

The exact folders may evolve, but keep business logic out of large page components.

---

## 20. Testing Priorities

At minimum, test the most important business logic:

### Unit Tests

- Buildable quantity calculation
- Bottleneck identification
- Combined BOM requirement calculation
- Order-status transition validation
- Price/total calculation

### Integration Tests

- Checkout succeeds with enough component inventory
- Checkout fails with insufficient component inventory
- Failed checkout does not create a partial order
- Failed checkout does not partially deduct inventory
- Successful checkout deducts correct combined quantities
- Order cancellation restores inventory once
- Customer cannot access another customer's order
- Customer cannot access admin routes

Manual end-to-end testing is still required even if automated tests are limited.

---

## 21. Definition of Done for Version 1

Version 1 is complete only when the following full flow works:

1. A customer registers.
2. The customer logs in.
3. The customer browses and filters products.
4. The customer opens a product.
5. The customer adds it to the cart.
6. The customer changes cart quantity.
7. Checkout validates real component inventory.
8. The order is created transactionally.
9. Required shared component stock is deducted.
10. Buildable quantities of affected kits change.
11. The customer sees the order in their account.
12. The admin sees the order in the admin panel.
13. The admin changes its status through valid transitions.
14. The customer sees the updated status.
15. Dashboard numbers reflect real order data.
16. The deployed Vercel URL works after a clean visit.
17. The layout works on mobile, tablet, and desktop.
18. Refreshing important pages does not break the application.
19. No real secrets are committed to Git.
20. README setup instructions work from a fresh clone.

---

## 22. Features Explicitly Deferred Until Core Completion

Do not build these until Version 1 is working and polished:

- Wishlist
- Reviews and ratings
- Coupons
- Project Finder quiz
- Product comparison
- Online card payment
- Social login
- Email notifications
- PDF invoices
- CSV export
- Multiple customer addresses
- Product variants
- Dark mode
- Subscription plans
- AI recommendations
- Multi-vendor support
- Live chat

A smaller complete application is better than many half-working features.

---

## 23. Development Process for Claude Code

Build the complete application by following this order:

### Stage 1 — Planning

1. Read this entire file.
2. Inspect the existing repository.
3. State assumptions.
4. Propose the final folder structure.
5. Propose the Prisma schema.
6. Identify risky parts, especially checkout and inventory.
7. Create a concise implementation checklist.
8. Do not start UI implementation before the schema is reviewed.

### Stage 2 — Foundation

1. Initialise Next.js with TypeScript and Tailwind.
2. Configure linting.
3. Configure environment variables.
4. Configure Neon and Prisma.
5. Create Prisma schema and migrations.
6. Create seed script.
7. Create database client safely for Next.js development.
8. Add reusable types, validation, and utilities.

### Stage 3 — Authentication and Authorisation

1. Implement register/login/logout.
2. Hash passwords.
3. Add CUSTOMER and ADMIN roles.
4. Protect account routes.
5. Protect admin routes and actions on the server.
6. Seed one admin account using environment-based credentials or documented safe defaults for local development.

### Stage 4 — Catalogue

1. Create categories and products.
2. Create component/BOM management.
3. Implement buildable quantity service.
4. Implement product listing and filtering.
5. Implement product details.
6. Add consistent loading, empty, and error states.

### Stage 5 — Cart and Checkout

1. Implement persistent cart.
2. Validate quantities.
3. Build checkout form.
4. Implement combined BOM requirements.
5. Implement transactional order creation.
6. Deduct shared inventory safely.
7. Add order confirmation.
8. Test concurrency-sensitive paths as far as practical.

### Stage 6 — Customer Account

1. Account overview.
2. Order history.
3. Secure order details.
4. Order-status timeline.

### Stage 7 — Admin Panel

1. Dashboard.
2. Product CRUD.
3. Category CRUD.
4. Component CRUD.
5. Inventory adjustments and movement history.
6. BOM editor.
7. Order management.
8. Bottleneck and low-stock views.

### Stage 8 — Polish and Deployment

1. Responsive design.
2. Accessibility check.
3. Replace placeholders.
4. Validate all forms.
5. Add tests.
6. Create README.
7. Prepare `.env.example`.
8. Deploy to Vercel.
9. Connect Neon production database.
10. Run production migrations.
11. Seed appropriate demo data.
12. Test the live URL in an incognito window.

After every stage:

- Run TypeScript checks.
- Run linting.
- Run relevant tests.
- Fix errors before proceeding.
- Summarise completed work and remaining tasks.
- Do not silently remove requirements.

---

## 24. Instructions for Code Quality

- Use strict TypeScript.
- Avoid `any` unless unavoidable and explained.
- Prefer reusable components without over-engineering.
- Keep server and client boundaries clear.
- Use Server Components by default.
- Add `"use client"` only when interactivity requires it.
- Keep database access on the server.
- Keep business logic in services.
- Avoid giant page components.
- Use semantic HTML.
- Maintain accessible labels and keyboard navigation.
- Use meaningful names.
- Add comments only where the reasoning is not obvious.
- Do not leave dead code.
- Do not include fake implementations disguised as complete features.
- Do not use hard-coded dashboard statistics.
- Do not use mock data after real database functionality exists.
- Do not replace transaction logic with simple sequential updates.

---

## 25. README Requirements

The final README must include:

- Project overview
- Main differentiator
- Feature list
- Technology stack
- Architecture explanation
- Database/BOM explanation
- Screenshots
- Local setup
- Environment variables
- Prisma migration instructions
- Seed instructions
- Development command
- Testing commands
- Deployment overview
- Demo customer/admin credentials
- Live URL
- Known limitations
- Future improvements

Do not expose production passwords or secrets in the README.

---

## 26. Submission Requirements

Prepare:

- Working mandatory live URL
- Customer website
- Admin panel
- Backend/server functionality
- Database integration
- README
- `.env.example`
- Prisma schema and migrations
- Seed data
- Screenshots
- Test/demo credentials

Do not commit or upload:

- `node_modules`
- `.next`
- real `.env` files
- secret credentials
- unnecessary build caches

---

## 27. First Instruction to Claude Code

Read this entire file and then build the complete ProtoNest Kits website.

Do not stop to explain your understanding, request approval, or wait for confirmation. Work through all development stages in order and complete the full application.

Before writing code, silently inspect the repository and plan the architecture, Prisma schema, relationships, checkout transaction, shared component inventory logic, and folder structure. Then proceed directly with implementation.

Requirements:

1. Build the complete customer website.
2. Build the complete protected admin panel.
3. Implement authentication and role-based access.
4. Implement PostgreSQL, Neon, and Prisma integration.
5. Implement the BOM-based shared component inventory system.
6. Implement transactional checkout and inventory deduction.
7. Implement order management and valid status transitions.
8. Implement responsive design, validation, loading states, empty states, and error handling.
9. Create realistic seed data.
10. Add tests for the important inventory and checkout logic.
11. Create the final README and `.env.example`.
12. Prepare the project for Vercel deployment.

Follow the stages in this document internally, but do not pause after each stage for approval. After each stage, run TypeScript checks, linting, and relevant tests, fix errors, and continue automatically.

Do not leave placeholder pages, fake dashboard values, mock-only functionality, TODO-only sections, or unfinished core features. Complete the whole website to the highest practical standard.

---

## 28. Final Product Standard

The finished result must demonstrate:

- A real e-commerce customer journey
- A functional admin panel
- Secure backend logic
- Persistent database data
- Transactional order processing
- Shared component-level inventory
- Calculated product availability
- Useful admin analytics
- Responsive and professional design
- Clear project structure
- Validation and error handling
- Reliable deployment

The project should be presentable as:

> ProtoNest Kits is a full-stack STEM e-commerce platform built with Next.js, TypeScript, PostgreSQL, and Prisma. Its BOM-based inventory engine calculates kit availability from shared electronic components and processes orders transactionally to maintain accurate stock across the catalogue.
