# Requirements

## Intent Check
- **User Request**: Build the Take Ownership web shop in 90 minutes using Lean AgentWorks
- **Request Type**: New Project (Greenfield)
- **Scope Estimate**: System-wide (store + admin, frontend + backend)
- **Complexity Estimate**: Moderate
- **Detail Level**: Lean

## Functional Requirements

### Store
1. **Home page**: grid of products with photo, name, price, condition grade badge, battery percentage. Search by name (case-insensitive), filter by category and grade. Sold-out devices show "Sold out".
2. **Product page**: photo, description, price, condition grade + meaning, battery bar, stock count, quantity picker, add-to-cart button.
3. **Cart**: item count in header (every unit counted). Change quantities, remove lines, see subtotal, shipping, total.
4. **Checkout**: name, phone, email, address — all required (empty field = error, no order created). Confirmation page shows order code and total.

### Admin
5. **Products**: table with grade and battery; add and edit products. New product may have no photo or use an existing seed image.
6. **Orders**: table newest-first, with order code, customer, total, status.

### Data Model
- **Product**: name, category (Laptop/Phone/Tablet/Accessory), grade (A/B/C/Parts), battery (0–100, required for Laptop/Phone/Tablet), price (VND integer), stock, description, photo path.
- **Order**: order code, customer details, lines (product, qty, unit price), shipping fee, total, status (New/Shipping/Completed/Cancelled), created date.

### Business Rules
- Shipping: free if subtotal ≥ 500,000 VND, else 30,000 VND.
- Stock: placing an order reduces stock. Sold-out or over-stock orders are rejected.
- Money displayed as `190.000 ₫`.
- Grade badge colors: A = green, B = yellow, C = orange, Parts = red.
- Battery: integer 0–100; accessories have none.

### Seed Data
- 10 devices from `seed/seed-products.json` loaded on first run.
- `npm run seed` resets to sample data and clears all orders.

## Non-Functional Requirements (Lean)
- Runs locally with `npm run dev`, no internet needed (fonts may load from Google Fonts).
- Data persists after restart (SQLite file server-side).
- Tests: Vitest (frontend unit), pytest (backend unit, shipping + stock), Playwright e2e (place an order, Chrome).
- `npm test` runs all tests and fails if any fail.

## Out of Scope
- Sign-in, online payment, discount codes, image upload, email, dark mode, phone layout, deployment.
- "Extras, if there's time" section from requirements.md.

## Success Criteria (from docs/requirements.md)
1. `npm install` + `npm run dev` → home page shows all 10 devices with photo, price, grade, battery.
2. Search and filters work correctly.
3. End-to-end purchase: add to cart, change qty, place order, see order code. Stock decreases, order appears in admin.
4. Shipping and total follow rules. Sold-out / over-stock blocked.
5. Owner can add and edit products; store updates immediately.
6. All changes survive restart. `npm run seed` restores sample data.
7. `npm test` passes; tests cover shipping and stock; no browser console errors.
8. Interface follows brand in `docs/BRAND.md`.
