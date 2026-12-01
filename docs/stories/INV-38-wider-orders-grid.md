---
id: INV-38
title: The wider Orders grid
type: feature
phase: Colour × size variants
priority: Should
size: M
status: Ready
created: 2026-11-30
tags:
  - story
  - orders
---

# INV-38 · The wider Orders grid

> [!abstract] Description
> As a **workshop owner**, I want **the Orders page as a wide grid with the client's phone, the delivery city and address, the products
> and the total price**, so that **I can work my orders like a spreadsheet without opening each one**.
> It adds the eleven columns in the human's order, the pinned Date/Full name/actions and the labelled sideways scroll, Date and Status
> sorting, the states and the compact phone card. The data it shows — the per-order **City** and **Address 1** and the **Total price** —
> is **INV-39**, built first; the **Order status** pill, picker and filters are **INV-32**, already built. The screens are in the same
> approved [INV-32 UI card](INV-32-orders-grid-ui.md), amended 2026-12-01, and the [design record](../design/specs/INV-32-orders-grid.md).
> This card is **the wider grid only**. The delivery City/Address, the price snapshot, the form City/Address/prices and the order page
> price/**Deliver to** are **INV-39**. This card does not add or change the status pill, picker or filter; the search stays today's
> (client, product or note); there is no column chooser and no status history. It shows what INV-39 stores and changes no stock, units
> or sales.
> It doesn't add an Address 2, a per-order source, a typed price, a discount or a delivery fee.
> The human approved the original card on 2026-11-30; the split into INV-39 and this grid-only card, and this trimmed card, were
> approved on 2026-12-01. It is `Ready`.
> The `## Technical work` section below is the tech-lead's earlier plan for the whole card. It is out of scope for this trimmed card; the
> tech-lead will remove or replace it. It is left here untouched.

> [!info] How it works today
> Today the Orders list shows **Client** (name, date and note), **Products**, **Ordered**, **To deliver**, **Delivered**, **Status**
> (an automatic badge) and Edit/Delete; the Status filter is **Open orders** (default), **Delivered**, **Cancelled**, **All orders**.
> It has no **Phone**, **City**, **Address 1**, **Total price** or **Source** column: the client's phone, city and source live on the
> client page, and the order page has no price or delivery line. **INV-32 ships first** (the hand-set Order status pill and both
> filters); **INV-39 ships second** (the delivery City/Address and the price snapshot). This card then widens the grid and displays
> their data.
> Example: Boutique Lina, 15 Oct 2026, 2 products, 80 units, 5 cancelled, no address, no price. The test example and the demo rule are
> in INV-39; the tests set the card's Indigo/89/69/TND 6,520/Instagram values, and the demo catalogue is untouched.

## Acceptance criteria

- [ ] **AC-1 · The grid and its eleven columns.** At 1024 px and wider, Orders shows one row per order with **Date · Full name · Phone ·
  Status · City · Address 1 · Product and variant · Total price · Note · Source · Quantity** and the actions, in that order. Boutique
  Lina's order reads: Date **15 Oct 2026**; Full name **Boutique Lina** (a link); Phone **71 234 567**; Status **Réalisation** (the pill
  built in INV-32; this card does not change it); City **Tunis**; Address 1 **12 Rue de Marseille**; Product and variant
  **50 × Denim Jacket (Indigo S 10 · M 20 · L 15 · XL 5)** and **30 × Denim Jeans 5-pocket (Indigo S 5 · M 10 · L 10 · XL 5)**;
  Total price **TND 6,520.000**; Note **Deliver before 5 Nov, call before.**; Source **Instagram**; Quantity **80 units**, then
  **70 to deliver · 5 delivered · 5 cancelled**. All eleven columns are always shown, there is no Columns button, a page holds 25
  orders, and below 1024 px the cards show instead of the grid. An empty Address 1, City or Note reads **—**; a client with no source
  reads **Not set**. The City, Address 1 and Total price are INV-39's saved values; this card only displays them.
- [ ] **AC-2 · The pinned columns, the sideways scroll and the states.** At 1024 and 1440 px, when the owner scrolls the grid sideways,
  Date, Full name and the actions stay in place, the header row stays, and the page itself never scrolls sideways. The middle is one
  labelled region ("Orders, all columns") reachable with Tab and the arrow keys, and a focused cell never hides under the header.
  **Scroll sideways for more columns.** shows only while the grid overflows. The loading state shows the header, totals, filters, column
  headers and five skeleton rows; the error reads **Couldn't load the orders.** · **Try again**; no orders reads **No orders yet** ·
  "Record a client's order to keep track of what you've promised to make." · **New order**; no open order reads **No open orders** ·
  "Every order has been delivered or cancelled." · **Show all orders**; no match reads **No orders match your filters** · "Try a
  different client, delivery, order status, product or note, or clear the filters." · **Clear filters**. The filters are hidden only
  when the workshop has no orders at all.
- [ ] **AC-3 · Products, quantity and long content.** The Product and variant cell lists one line per product with its quantity and
  variants; with five products it shows the first three and **+ 2 more products**; each line is the INV-13 wording, e.g.
  **50 × Denim Jacket (Indigo S 10 · M 20 · L 15 · XL 5)**. Quantity is the order's total units, e.g. **80 units**, then **70 to
  deliver · 5 delivered · 5 cancelled**; a part with zero is left out. A 100-character name cuts with `…` in one line (the link's name
  is full); a long address cuts with `…`; the note stops at two lines; a 7-digit quantity fits; money never cuts or wraps — the column
  widens and the grid scrolls.
- [ ] **AC-4 · Sorting, the search and the filters.** The default is **Newest first**. The **Date** and **Status** headers sort: Date
  newest first, a second press oldest first; Status follows the thirteen's order (**Confirmé** first) and a second press reverses it.
  No other column sorts. On a phone, **Sort** offers **Newest first**, **Oldest first** and **Order status**. The search stays
  **Search client, product or note** and matches today's fields — client, product and note, not the phone. The Client filter stays; the
  **Delivery** and **Order status** filters are INV-32's and this card does not add or change them. The sort and filters stay in the web
  address; there is no column chooser.
- [ ] **AC-5 · The compact phone card and dark mode.** At 375 px each order is one compact card: the **full name** (a link) and the
  **Order status** pill; the date **15 Oct 2026**; the **Total price** **TND 6,520.000**, or **No price**; the first product with its
  variants, e.g. **50 × Denim Jacket (Indigo S 10 · M 20 · L 15 · XL 5)**, then **+ 1 more product**; **Edit** and **Delete** at 44 px.
  The card does not show the phone, city, address, source, note, the other products or the progress counts — those are on the order
  page. Pressing the pill opens the existing **Order status** sheet from INV-32 at 44 px; this card does not change that sheet. If the
  name and pill do not fit, the pill moves under the name and the word is never cut. At 320 px nothing scrolls sideways. In dark mode
  the card, the pill and the muted lines meet 4.5:1, and no colour alone carries a meaning.

---

## Technical work
> [!warning] Complex · CRITICAL · backend + frontend · 8 commits
> Tech-lead · 2026-12-01 · proposed
> Why complex: it adds a decimal price snapshot and a migration, a new eleven-column pinned grid, a sort contract and a new phone
> card. The card says M; I challenge that to **L** — this is the wide-grid half of the INV-32/INV-38 split, not a small increment.

### In short
First the data: the order keeps its delivery City and Address 1, and a price snapshot (the line's selling price at save plus the order
total, with a marker for orders saved before this feature). Then the API carries the client's phone/source, the order's delivery fields
and its money to the page; the server adds Date/Status sorting. The frontend then builds the eleven-column grid with its pinned Date,
Full name and actions, labelled sideways scroll and compact phone card, adds City/Address and the price preview to the order form, and
finishes the order page's price and **Deliver to** line. The browser golden path is updated to the new grid and the phone card. Money is
stored and summed as decimal strings with `Brick\Math\BigDecimal`; the screens format the server's strings and never compute.

### Steps

| Step         | What it does                                         | Proves                       | Lane     | Who                | Size       |
| ------------ | ---------------------------------------------------- | ---------------------------- | -------- | ------------------ | ---------- |
| **INV-38-a** | The delivery fields and the price snapshot columns   | AC-4, AC-5                   | CRITICAL | Backend            | ~220 lines |
| **INV-38-b** | The price snapshot on save                           | AC-4                         | CRITICAL | Backend            | ~320 lines |
| **INV-38-c** | The grid payload and the TS contract                 | AC-1, AC-3, AC-4, AC-5       | CRITICAL | Backend + FE types | ~280 lines |
| **INV-38-d** | Date and Status sorting on the server                | AC-6                         | CRITICAL | Backend            | ~220 lines |
| **INV-38-e** | City, Address 1 and prices in the forms              | AC-4, AC-5                   | CRITICAL | Frontend           | ~320 lines |
| **INV-38-f** | The wide desktop grid, pinned and scrolling          | AC-1, AC-2, AC-3             | CRITICAL | Frontend           | ~420 lines |
| **INV-38-g** | The phone card, Sort and the grid states             | AC-2, AC-6, AC-7             | CRITICAL | Frontend           | ~300 lines |
| **INV-38-h** | The order page price/Deliver to and the browser path | AC-1, AC-2, AC-4, AC-5, AC-7 | CRITICAL | Frontend + browser | ~220 lines |

Every step keeps `composer test`, `npx vp test`, `npm run check`, `npm run types:check` and `npm run build` green. The database changes
(`INV-38-a`) and the final delivery run `composer test:pgsql`; the browser suite runs at `INV-38-h`. Line estimates are production code;
the tests add roughly the same.

#### INV-38-a · The delivery fields and the price snapshot columns
**Commit:** `feat(orders): delivery fields and price snapshot columns (INV-38-a)`

**Tests**
- 1 migration/schema test: the new nullable columns, their types, the PostgreSQL non-negative price checks, and `prices_saved_at`
  null on every existing order; no backfill, so an old order has no price and no delivery values.
- `OrderSchemaTest`: the new columns are present in the full `ordersMigration()` round trip.
- `OrderDeliveryPriceMigrationTest`: `down()` removes the columns and checks; `up()` restores them; existing rows stay null.

**What to build**
- Migration `2026_12_01_100000_add_order_delivery_and_prices.php`:
  - `orders.delivery_city` string(60) nullable; `orders.delivery_address` string(200) nullable.
  - `orders.total_price` decimal(20,4) nullable; `orders.prices_saved_at` timestamp nullable. The marker distinguishes an order
    saved before this feature (null → its next save snapshots) from an order whose saved line truly has no price.
  - `order_lines.unit_price` decimal(12,4) nullable (the product's selling price at save; null means no price).
  - PostgreSQL checks `total_price IS NULL OR total_price >= 0` and `unit_price IS NULL OR unit_price >= 0`. No defaults, no
    backfill: every existing order and line stays null. No new index: the Date list uses the existing
    `(workshop_id, ordered_on, id)` and the Order status filter uses INV-32's index; the fixed Status order is handled by a CASE
    in INV-38-d, not an index.
- `Order`: cast `total_price` to `decimal:4`, `prices_saved_at` to `datetime`; add `delivery_city`, `delivery_address`,
  `total_price`, `prices_saved_at` to `#[Fillable]` only for the Actions. `OrderLine`: cast/fillable `unit_price` decimal:4.
  `OrderFactory`/`OrderLineFactory` need no explicit default (the columns are nullable).
- `tests/Pest.php`: add `orderGridMigration()`; make `ordersMigration()` carry it after the order-status migration — `up()`
  orders → status → grid, `down()` grid → status → orders — so the F-60 rollback tests keep working. Update `OrderSchemaTest`.

> [!example]- Files (7)
> - `database/migrations/2026_12_01_100000_add_order_delivery_and_prices.php`
> - `app/Models/Order.php`
> - `app/Models/OrderLine.php`
> - `database/factories/OrderFactory.php`
> - `tests/Pest.php`
> - `tests/Feature/Orders/OrderSchemaTest.php`
> - `tests/Feature/Orders/OrderDeliveryPriceMigrationTest.php`

#### INV-38-b · The price snapshot on save
**Commit:** `feat(orders): snapshot the product prices when an order is saved (INV-38-b)`

**Tests**
- `OrderPriceSnapshotTest` (feature, using the demo jacket at 89 and the jeans at the card’s 69, set in the test): 50 ×
  **TND 89.000** + 30 × **TND 69.000** → order total `6520.0000`; the lines keep `89.0000` / `69.0000`; a later product price
  change leaves the order at 6520.0000.
- No price: a product with `selling_price = null` stores `unit_price = null`, is left out of the total; no priced line → order total
  null; one unpriced + one priced → the priced sum and the unpriced line null; a product at `0.0000` stores a real 0 and the total is
  `0.0000`, not No price.
- Existing order: `prices_saved_at` null, lines null; the first save takes the current product prices and sets the marker; a later
  edit preserves those line prices, while a newly added line takes the current price.
- A removed line’s saved price no longer contributes; the remaining lines keep their prices. The total is always the sum of the
  currently saved lines.
- No stock, unit, sale or tracker figures change (the existing `OrdersNeverTouchStockTest` stays green).
- `OrderWriteTest`/`OrderSizesWriteTest` keep their existing payloads; `validOrderPayload()` gains the optional delivery fields.

**What to build**
- `app/Actions/Orders/SnapshotOrderPrices.php` (new): after `SyncOrderLines`, inside the order transaction, reads the order’s lines
  with their products (the product rows are already locked by the sync), and for each line:
  - if `prices_saved_at` is null (first save after INV-38), take the product’s current `selling_price`;
  - otherwise keep the line’s saved `unit_price`; a newly added line has no saved price and takes the current product price; a
    removed line is already gone.
  - store `order_lines.unit_price`; sum `unit_price × quantity` with `Brick\Math\BigDecimal` to scale 4; `orders.total_price` is
    null when no line has a price, the exact sum otherwise; set `prices_saved_at` on the first snapshot. No floats, no `round()`, no
    UI maths.
- `RecordOrder` and `UpdateOrder`: carry `delivery_city`/`delivery_address` from validated data and call the snapshot after the
  lines are synced. `StoreOrderRequest`/`UpdateOrderRequest`: `delivery_city` nullable string max 60; `delivery_address` nullable
  string max 200. No price is ever accepted from the client.
- `SyncOrderLines` keeps its lock order and line sync; the snapshot is the only new write. The existing order transaction covers
  lines, prices and total.

> [!example]- Files (8)
> - `app/Actions/Orders/SnapshotOrderPrices.php`
> - `app/Actions/Orders/SyncOrderLines.php`
> - `app/Actions/Orders/RecordOrder.php`
> - `app/Actions/Orders/UpdateOrder.php`
> - `app/Http/Requests/Orders/StoreOrderRequest.php`
> - `app/Http/Requests/Orders/UpdateOrderRequest.php`
> - `tests/Pest.php`
> - `tests/Feature/Orders/OrderPriceSnapshotTest.php`

#### INV-38-c · The grid payload and the TS contract
**Commit:** `feat(orders): the grid payload and the price contract (INV-38-c)`

**Tests**
- `OrdersIndexTest`/`OrderPageTest`: each order carries `delivery_city`, `delivery_address`, `total_price`, `unpriced_lines`,
  `client_phone`, `client_source`, `client_source_label`; each line carries `unit_price`; the service fields are the stored
  strings, not a screen computation.
- `ClientPageTest`: the client page still gets the same order fields and its own delivery filter; the grid-only fields do not break
  its compact table.
- `npm run types:check` and `npx vp test`: the `Order`/`OrderLine` fixtures compile; no new UI yet.

**What to build**
- `OrderResource`: add `delivery_city`, `delivery_address`, `total_price`, `unpriced_lines` (count of lines with `unit_price` null),
  `client_phone`, `client_source`, `client_source_label` (from the loaded `clientRecord`); keep `client_details` show-only and its
  existing null-on-list contract. No query in the Resource.
- `OrderLineResource`: add `unit_price` (string|null).
- `OrderBook::list()`: eager-load `clientRecord` and the existing lines/products in the same query budget; the client’s phone and
  source are read from that relation; no N+1.
- `resources/js/types/domain.ts`: `Order` gains `delivery_city`, `delivery_address`, `total_price`, `unpriced_lines`,
  `client_phone`, `client_source`, `client_source_label`; `OrderLine` gains `unit_price`. The 13 `OrderStatus` keys, `status` and
  `order_status` stay as they are. Update all six `Order` fixtures mechanically; keep each fixture’s existing automatic values.
- This is the contract commit: the six fixtures are mechanical, and the step is deliberately one commit.

> [!example]- Files (13)
> - `app/Http/Resources/OrderResource.php`
> - `app/Http/Resources/OrderLineResource.php`
> - `app/Services/Orders/OrderBook.php`
> - `resources/js/types/domain.ts`
> - `resources/js/components/orders/delete-order-dialog.test.tsx`
> - `resources/js/components/orders/orders-table.test.tsx`
> - `resources/js/pages/orders/index.test.tsx`
> - `resources/js/pages/orders/show.test.tsx`
> - `resources/js/pages/orders/edit.test.tsx`
> - `resources/js/pages/clients/show.test.tsx`
> - `tests/Feature/Orders/OrderPageTest.php`
> - `tests/Feature/Orders/OrdersIndexTest.php`
> - `tests/Feature/Clients/ClientPageTest.php`

#### INV-38-d · Date and Status sorting on the server
**Commit:** `feat(orders): sort the list by Date and Order status (INV-38-d)`

**Tests**
- `OrdersIndexTest`: default **Newest first** (`date desc`); Date second press oldest first; Status sorts by the fixed 13 order
  (**Confirmé** first), second press reverses, never alphabetical; no other column sorts; `sort`/`direction` stay with search and
  the filters in the URL; unknown values are refused on `sort`/`direction`.
- `ClientPageTest`: the client page keeps its existing newest-first default; the sort contract does not change its columns.
- `npx vp test` and `types:check` stay green; the frontend sort state is INV-38-g.

**What to build**
- `IndexOrderRequest`: `sort` nullable, `date|status`, default `date`; `direction` nullable, `asc|desc`, default `desc`; include both
  in the normalised filters. `OrderBook::list()` gains the two values; Date uses the existing `(workshop_id, ordered_on, id)`
  index; Status uses a `CASE order_status WHEN … THEN 1 … 13 END` built from `OrderStatus::cases()` (the card’s fixed order, not
  alphabetical), with `direction`; the order status filter index remains the one from INV-32. No new index: the list is 25 a page and
  the CASE sort cannot use one; the default/filter paths do.
- `OrderController@index`: pass `sort`/`direction` into `filters`/the query; `ClientController@show`: call the new list signature
  with the default date/desc, keeping its own page unchanged.
- `resources/js/types/domain.ts`: `OrderFilters` gains `sort: 'date'|'status'` and `direction: 'asc'|'desc'`; the phone labels
  **Newest first**/`date desc`, **Oldest first**/`date asc`, **Order status**/`status asc` are added with the UI in INV-38-g.

> [!example]- Files (7)
> - `app/Http/Requests/Orders/IndexOrderRequest.php`
> - `app/Services/Orders/OrderBook.php`
> - `app/Http/Controllers/OrderController.php`
> - `app/Http/Controllers/ClientController.php`
> - `resources/js/types/domain.ts`
> - `tests/Feature/Orders/OrdersIndexTest.php`
> - `tests/Feature/Clients/ClientPageTest.php`

#### INV-38-e · City, Address 1 and prices in the forms
**Commit:** `feat(orders): City, Address 1 and the price display in the forms (INV-38-e)`

**Tests**
- `order-form.test`: City and Address 1 are optional, above Note, 44 px on phone; New starts City with the client's city and an
  empty Address; Edit shows the saved values; clearing either saves null.
- Product price display: a new line shows the product's server `selling_price` or **No price**; an Edit line shows its saved
  `unit_price` (not the product's later price); the form never adds or multiplies money in TS; the Edit `Total price` is the server's
  saved total or **No price**, read-only, and New has no total until the order is saved.
- `OrderPagesTest`: the create/edit order carries its delivery fields and the product payload carries `selling_price`.
- Existing order tests keep their totals and figures; no stock/sale movement.

**What to build**
- `OrderStockProductResource` adds `selling_price` (string|null) for the form; `OrderBook::PRODUCT_COLUMNS` adds `selling_price` so
  the search and `line_products` payloads carry it without a query. `domain.ts` `OrderProduct`/`OrderStockProduct` gain
  `selling_price`; the line order type gains `unit_price`.
- `OrderForm`: `OrderFormData` gains `delivery_city`/`delivery_address`; New seeds City from the client's city, Edit from the saved
  order; City has the existing `cities` datalist, Address 1 is one line; both optional. Edit adds a read-only **Total price**
  (server `order.total_price` or **No price**) in Details; New has no total field.
- `OrderLinesEditor`/`QuantityGrid`: each line shows the server price — new line: product `selling_price`; Edit line: saved
  `unit_price`; **No price** when null; the footer band gains **Prices are saved with the order.** The footer total is the server's
  saved order total/No price, never a TS sum. A partial order shows the priced sum and the server's unpriced count, with the card's
  **1 product has no price** wording.
- `cities` and `order_statuses` props already exist; no new route. `OrderFormData` and the create/edit props are in `domain.ts`.

> [!example]- Files (8)
> - `resources/js/components/orders/order-form.tsx`
> - `resources/js/components/orders/order-lines-editor.tsx`
> - `resources/js/components/orders/quantity-grid.tsx`
> - `app/Http/Resources/OrderStockProductResource.php`
> - `app/Services/Orders/OrderBook.php`
> - `resources/js/types/domain.ts`
> - `resources/js/components/orders/order-form.test.tsx`
> - `tests/Feature/Orders/OrderPagesTest.php`

#### INV-38-f · The wide desktop grid, pinned and scrolling
**Commit:** `feat(orders): the eleven-column Orders grid (INV-38-f)`

**Tests**
- New `orders-grid.test`: one row per order with exactly **Date · Full name · Phone · Status · City · Address 1 · Product and
  variant · Total price · Note · Source · Quantity** and actions; the status is the INV-32 pill; **—** for empty City/Address/Note;
  **Not set** for no source; **No price**/partial for money; 3 products then **+ 2 more products**; the quantity line; money never
  wraps.
- `orders/index.test`: the Orders page renders the grid instead of the old table; the existing filters, totals, pagination and
  status change still work; the client page still uses its compact table.
- The grid tests cover 25 rows, the scroll region’s accessible name and the **Scroll sideways for more columns.** line; the
  browser at 1024/1440 proves the pinned columns and no page sideways.

**What to build**
- New `resources/js/components/orders/orders-grid.tsx` for the Orders page: a scrollable table/grid with the eleven columns and
  actions, one row per order. Date, Full name and the actions are sticky/pinned; the header row is sticky; the middle is one
  focusable region **Orders, all columns**; **Scroll sideways for more columns.** is shown only while the region overflows. Below
  1024 px the grid is not rendered (the phone card is INV-38-g). Use the INV-32 `OrderStatusPill`, `formatOrderLineCells`,
  `formatMoney`/`formatCount`; never compute money.
- `OrdersIndex` renders `OrdersGrid` for the Orders page; `OrdersTable` stays the client page’s compact table and is not rewritten.
  The filters, totals, pagination, no-order/no-open/no-match states and the status pill/filter from INV-32 remain.
- The Date and Status headers are sort buttons (the sort state and server are INV-38-d); `aria-sort`; no other header sorts.
- Loading/error states and the phone card are INV-38-g; this step is the desktop grid only.

> [!example]- Files (4)
> - `resources/js/components/orders/orders-grid.tsx`
> - `resources/js/pages/orders/index.tsx`
> - `resources/js/components/orders/orders-grid.test.tsx`
> - `resources/js/pages/orders/index.test.tsx`

#### INV-38-g · The phone card, Sort and the grid states
**Commit:** `feat(orders): the compact phone card, Sort and grid states (INV-38-g)`

**Tests**
- New phone-card tests: 375 px card with the full name link and status pill, date, total/No price, first product with variants,
  **+ 1 more product**, Edit/Delete at 44 px; no phone/city/address/source/note/counts; 320 px no sideways; the INV-32 status
  sheet still opens from the pill.
- `OrdersFilters`/`orders/index.test`: the phone **Sort** offers **Newest first**, **Oldest first**, **Order status**; the URL,
  default and combining with Delivery/Order status/Client/search; Sort does not count in the Filters badge.
- Grid states: loading shows the header, totals, filters, column headers and five skeleton rows; error reads **Couldn't load the
  orders.** · **Try again**; no orders/no open/no match keep the card’s exact words; filters hidden only when there are no orders.
- No test weakens the existing empty/filter/status tests.

**What to build**
- `OrdersGrid` phone card at <1024 px: name link + `OrderStatusPill`; date; total or **No price**; first product line; `+ N more
  product(s)`; Edit/Delete at 44 px. The pill keeps the INV-32 sheet (no change).
- `OrdersFilters`: add **Sort** to the phone Filters sheet (Delivery, Order status, Client, Sort); the count excludes Sort. The
  `OrdersIndex` sort state maps **Newest first** = date desc, **Oldest first** = date asc, **Order status** = status asc; desktop
  header buttons use the same URL.
- `OrdersIndex`: loading/error state around the list visit (page header, totals, filters visible; five skeleton grid rows; error +
  **Try again**); the existing no-order/no-open/no-match states. The grid receives the loading flag.
- The grid/card never computes money; the server strings are formatted.

> [!example]- Files (5)
> - `resources/js/components/orders/orders-grid.tsx`
> - `resources/js/components/orders/orders-filters.tsx`
> - `resources/js/pages/orders/index.tsx`
> - `resources/js/components/orders/orders-grid.test.tsx`
> - `resources/js/pages/orders/index.test.tsx`

#### INV-38-h · The order page price/Deliver to and the browser path
**Commit:** `feat(orders): the order page price and Deliver to, and the browser grid path (INV-38-h)`

**Tests**
- `orders/show.test`: the description ends `· TND 6,520.000` or `· No price`; a partial order shows the muted unpriced count; the
  line’s **No price** is shown for an unpriced product; **Deliver to** reads `Tunis · 12 Rue de Marseille` when set and is absent when
  both are empty; the client’s own city no longer appears in the client line; the tracker is unchanged.
- Browser `OrderGoldenPathTest`: the new grid’s first row has all eleven columns and the exact example values (Date, name, phone,
  status pill, city, address, product lines, total, note, source, quantity); the pinned columns and sideways scroll at 1024/1440;
  the 375 phone card; the status change, price and **Deliver to** flow; the existing INV-19/INV-32 assertions kept;
  `assertNoJavaScriptErrors`; `composer test:browser` 8/8.
- No stock/sale change; the client page’s compact table tests stay green.

**What to build**
- `OrderHeader`: add the total (or **No price**, and the partial muted note) to the PageHeader description; remove the client’s
  own city from the client line (it stays on her page); add **Deliver to** `City · Address 1` from the order fields, absent when
  both empty.
- `OrderProductCard`: show the line’s `unit_price` or **No price**; no money maths.
- Update the browser golden path to the new grid and phone card; no new browser file; keep the suite at 8. The 1024/1440 pinned
  and scroll checks, and the 375 card, are the browser coverage for AC-1/2/7.

> [!example]- Files (4)
> - `resources/js/components/orders/order-header.tsx`
> - `resources/js/components/orders/order-product-card.tsx`
> - `resources/js/pages/orders/show.test.tsx`
> - `tests/Browser/OrderGoldenPathTest.php`

### Contract (frozen before dispatch)

**Schema**
- `orders.delivery_city` string(60) nullable; `orders.delivery_address` string(200) nullable; `orders.total_price` decimal(20,4)
  nullable; `orders.prices_saved_at` timestamp nullable; `order_lines.unit_price` decimal(12,4) nullable.
- No default and no backfill: every existing order/line is null (No price, — for City/Address, `prices_saved_at` null). PostgreSQL
  checks the two prices are null or non-negative. Existing indexes `(workshop_id, ordered_on, id)` (Date) and INV-32's
  `(workshop_id, order_status, ordered_on, id)` (filter) stay; no new index is planned for the fixed status order (a CASE sort on
  25 rows; see Decisions).

**Data**
- `Order` carries `delivery_city`, `delivery_address`, `total_price`, `prices_saved_at`; `OrderLine` carries `unit_price`.
  `total_price` and `unit_price` are decimal strings scale 4; null means No price; `0.0000` is a real zero price.
- The total is the sum of the saved line prices (`unit_price × quantity`), stored as a snapshot; the line unit price is the
  product’s `selling_price` at save. `prices_saved_at` marks that a snapshot has happened.

**Resources and TS**
- `OrderResource` adds `delivery_city`, `delivery_address`, `total_price`, `unpriced_lines`, `client_phone`, `client_source`,
  `client_source_label`; `client_details` stays show-only. `OrderLineResource` adds `unit_price`. `OrderProduct`/
  `OrderStockProduct` gain `selling_price` for the form; `OrderBook` eager-loads `clientRecord` and the product price with no N+1.
- `resources/js/types/domain.ts`: `Order` gains the seven fields, `OrderLine` `unit_price`, `OrderProduct`/`OrderStockProduct`
  `selling_price`; `OrderFormData` gains `delivery_city`/`delivery_address`; `OrderFilters` gains
  `sort: 'date'|'status'` and `direction: 'asc'|'desc'`. The 13 `OrderStatus` keys, `status`/`order_status` and the options stay
  as INV-32.

**Routes and query**
- No new route. `GET orders.index` accepts `sort=date|status` and `direction=asc|desc` (default date/desc), validated in
  `IndexOrderRequest`; Date uses the existing index, Status a CASE built from `OrderStatus::cases()` in the fixed 13 order.
- `POST/PUT orders` keep their existing routes and accept the optional `delivery_city`/`delivery_address`; they never accept a
  price. `orders.create/edit` already carry `cities`/`order_statuses`; their `Order` carries the delivery/total fields.
- `orders.show` carries the same `Order`/`OrderLine` fields; the Order tracker and the status endpoint are untouched.

**Screens**
- The Orders page uses a new `OrdersGrid`; the client page keeps its compact `OrdersTable`. The grid shows
  **Date · Full name · Phone · Status · City · Address 1 · Product and variant · Total price · Note · Source · Quantity** and the
  actions, with sticky Date/Full name/actions, a sticky header, the named scroll region and **Scroll sideways for more columns.**
  **Status** stays the header; the INV-32 pill/filter are unchanged.
- The phone card shows name + pill, date, total, first product + N more, Edit/Delete at 44 px; no phone/city/address/source/note/
  counts. The INV-32 sheet is reused unchanged.
- New/Edit Details gains **City**, **Address 1** and, on Edit, a read-only **Total price** (No price when null); the Products card
  shows each product’s server price or **No price**, with **Prices are saved with the order.** The order page description adds the
  total/No price; **Deliver to** shows the order’s City · Address; the client’s own city leaves the client line.

### Decisions
- **Size: L, not M.** The card’s M is too small for a migration + snapshot money + eleven-column pinned grid + sorting + a new
  phone card. The eight commits are deliberate; if M is required, split the card rather than compress these steps.
- **A stored total plus a line price and a snapshot marker.** `order_lines.unit_price` is the product price at save;
  `orders.total_price` is the stored sum; `prices_saved_at` distinguishes a never-snapshotted old order (null → next save takes
  current prices) from a saved order whose product genuinely has no price (null unit price, preserved). Computing the total on
  every screen would repeat the snapshot and make old/new null indistinguishable.
- **Scale 4, no rounding at save.** `unit_price` follows the product’s 4-decimal price; `unit_price × quantity` and the sum stay
  exact at scale 4; the order total is `decimal(20,4)`. The screen’s `formatMoney` applies the currency’s display digits (TND 3);
  no float or TS arithmetic. The product price is read under the existing product locks in the save transaction.
- **The card’s sum is the invariant.** The total is the sum of the currently saved lines; an existing line keeps its saved price,
  a new line takes the current price, and a line no longer on the order no longer contributes.
- **Status sorts by the thirteen’s order, never alphabetically.** A CASE from `OrderStatus::cases()`; the existing order-status
  filter index helps the filter, not the CASE sort; 25 orders a page makes that acceptable. Date uses its existing index.
- **A new `OrdersGrid`; the client table is untouched.** The client page’s compact `OrdersTable` keeps its columns and the
  INV-32 read-only pill; only the Orders page gets the wide grid and phone card.
- **The INV-32 status pill, picker and two filters are reused, not changed.** The grid’s Status header is **Status**; the filter,
  form field and order-page label remain **Order status**.
- **No stock, sale, unit or tracker write.** The price snapshot and delivery fields are order data only; existing order tests and
  `OrdersNeverTouchStockTest` stay green.

### Order
Backend/data: `INV-38-a` (columns) → `INV-38-b` (price snapshot) → `INV-38-c` (payload/types) → `INV-38-d` (sort).
Frontend: `INV-38-e` (form City/Address/prices) → `INV-38-f` (desktop grid) → `INV-38-g` (phone card/Sort/states) →
`INV-38-h` (order page/browser). `INV-38-e` can start after c; f after c/d; g after f; h after g. Every step keeps
`composer test` and `npx vp test` green; `composer test:pgsql` runs at a (migration) and before delivery; the browser suite at h.

### Risks
- **Money precision and no-price semantics.** The scale-4 strings, null vs `0.0000`, partial sum and the snapshot marker are
  tested with exact strings; no floats or TS maths. If the product-owner changes the snapshot precision, the migration and
  tests change before dispatch.
- **Old orders vs saved-without-price orders.** `prices_saved_at` is the guard; a missing marker is “never snapshotted”, a set
  marker with a null line is a real “No price”. This must be tested on the first save and the second edit.
- **Sticky grid and browser.** The grid’s sticky Date/Full name/actions, header, focus, arrow-key scroll, the “Scroll sideways”
  line and the no-page-sideways rule are browser-tested at 1024/1440; the 375 card at 375/320. The `OrderGoldenPathTest` changes
  from the old six-column table to the eleven-column grid; no assertion may be weakened.
- **The card’s example vs the demo catalogue.** The demo products are White and the jeans’ selling price is 79.000, so the demo
  order totals 6,820.000, not the card’s Indigo / 69.000 / 6,520.000; the demo client has no Instagram source. The browser/price tests
  must set their own product colours/prices and client source/address to the card’s example, or the product-owner confirms using the
  actual demo values. No seeder change is made without that answer.
- **The migration chain.** The new columns are carried by `ordersMigration()` as INV-32’s status migration is, with `OrderSchemaTest`
  and a migration test; the F-60 rollback tests must not need edits.
- **Product price timing.** The snapshot reads the locked product price in the save transaction; a later product price change
  cannot rewrite a saved order. New lines take the price at their save.
- **List payload N+1.** The client and product price are eager-loaded with the existing line relations; no per-row query.
- **The client page and INV-32.** The compact client table and the status pill/filters are reused unchanged; this card must not
  regress the status column, the two filters or the one-click save.
